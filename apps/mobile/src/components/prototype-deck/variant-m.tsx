// PROTOTYPE (wayfinder ticket #26) — spring pager plus a zoom out where the
// card itself shrinks into the grid. T3 (soft parallax) was picked; the other
// feels stay only so the file still reads against ticket #26.
import { useEffect, useState, useRef, type ComponentType } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  FadeIn,
  interpolate,
  FlipOutEasyY,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { DISHES, type ProtoDish } from './data';
import { Info, styles as card } from './variant-f';
import { FaceDown, type WaitingProps } from './variant-l';

type Feel = 'glide' | 'depth' | 'parallax' | 'toss' | 'cube' | 'melt';

const SIDE = 24;
const GAP = 10;
const TOP = 56;
const BAR = 68; // the pink prototype switcher
const END = DISHES.length; // position of the end slide

// Critically damped: settles without a bounce or a hard stop.
const PAGE = { damping: 26, stiffness: 170, mass: 0.9 };
const ZOOM = { damping: 24, stiffness: 190, mass: 0.9 };

const tick = () => Haptics.selectionAsync();
const thump = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

interface DeckProps {
  feel?: Feel;
  ready: number; // how many dishes have arrived
  slow: boolean;
  Waiting: ComponentType<WaitingProps>;
  deal?: boolean; // #27 L4: the first wait is the grid itself
}

export function Deck({ feel = 'parallax', ready, slow, Waiting, deal }: DeckProps) {
  const insets = useSafeAreaInsets();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(!!deal);
  const position = useSharedValue(0); // which dish, fractional while dragging
  const zoom = useSharedValue(deal ? 1 : 0); // 0 = card, 1 = grid
  const start = useSharedValue(0);

  const cardWidth = width - SIDE * 2;
  const cardHeight = height - TOP - insets.bottom;
  const step = cardWidth + GAP;

  const settle = (i: number) => {
    setIndex(i);
    tick();
  };
  useAnimatedReaction(
    () => Math.max(0, Math.min(END, Math.round(position.value))),
    (next, prev) => {
      if (prev !== null && next !== prev) runOnJS(settle)(next);
    },
  );

  const page = Gesture.Pan()
    .enabled(!open)
    .activeOffsetX([-10, 10])
    .failOffsetY([-15, 15])
    .onStart(() => {
      start.value = position.value;
    })
    .onUpdate((e) => {
      const next = start.value - e.translationX / step;
      // Rubber band past either end.
      position.value = next < 0 ? next * 0.3 : next > END ? END + (next - END) * 0.3 : next;
    })
    .onEnd((e) => {
      // Where the finger was heading, at most one dish from where it began.
      const projected = position.value - (e.velocityX * 0.18) / step;
      const from = Math.round(start.value);
      const target = Math.max(0, Math.min(END, Math.max(from - 1, Math.min(from + 1, Math.round(projected)))));
      position.value = withSpring(target, { ...PAGE, velocity: -e.velocityX / step });
    });

  const pull = Gesture.Pan()
    .enabled(!open && index < END)
    .activeOffsetY(15)
    .failOffsetX([-15, 15])
    .onUpdate((e) => {
      zoom.value = Math.max(0, Math.min(1, e.translationY / 260));
    })
    .onEnd((e) => {
      const commit = zoom.value > 0.35 || e.velocityY > 700;
      zoom.value = withSpring(commit ? 1 : 0, ZOOM);
      if (commit) {
        runOnJS(setOpen)(true);
        runOnJS(thump)();
      }
    });

  const show = () => {
    thump();
    setOpen(true);
    zoom.value = withSpring(1, ZOOM);
  };
  const dealt = useRef(false); // a card has already been opened
  const pick = (i: number) => {
    dealt.current = true;
    thump();
    setOpen(false);
    setIndex(i);
    // The pager is hidden while the grid is up, so it can move unseen.
    position.value = i;
    zoom.value = withSpring(0, ZOOM);
  };

  // Dealing: once the first dishes have flipped, the first card grows by itself.
  const dealing = !!deal && ready > 0;
  useEffect(() => {
    if (!dealing) return;
    const id = setTimeout(() => {
      if (!dealt.current) pick(0);
    }, 1300);
    return () => clearTimeout(id);
    // pick only closes over stable setters and shared values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealing]);

  const pager = useAnimatedStyle(() => ({ opacity: zoom.value > 0.001 ? 0 : 1 }));
  const grid = useAnimatedStyle(() => ({ opacity: zoom.value > 0.001 ? 1 : 0 }));

  return (
    <View style={[local.fill, { paddingTop: TOP }]} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {width > 0 && (
        <GestureDetector gesture={Gesture.Race(page, pull)}>
          <View style={{ width, height: cardHeight }}>
            <Animated.View style={[StyleSheet.absoluteFill, pager]} pointerEvents={open ? 'none' : 'auto'}>
              {DISHES.map((d, i) => (
                <Slide key={d.id} dish={d} index={i} feel={feel} position={position} width={cardWidth} height={cardHeight} pending={i >= ready ? <Waiting slow={slow} compact={ready > 0} /> : null} />
              ))}
              <EndSlide position={position} width={cardWidth} height={cardHeight} onRestart={() => (position.value = withSpring(0, PAGE))} />
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, grid]} pointerEvents={open ? 'auto' : 'none'}>
              {DISHES.map((d, i) => (
                <Tile key={d.id} dish={d} index={i} current={index} position={position} zoom={zoom} width={width} height={cardHeight} onPick={pick} pending={i >= ready} dealDelay={deal ? (i < 2 ? i : i - 2) * 160 : 0} />
              ))}
            </Animated.View>
          </View>
        </GestureDetector>
      )}
      {ready > 0 && index < END && !open && (
        <Pressable accessibilityRole="button" style={local.pill} hitSlop={10} onPress={show}>
          <Text style={local.counter}>{index + 1} of {DISHES.length}  ▦</Text>
        </Pressable>
      )}
    </View>
  );
}

function Slide({ dish, index, feel, position, width, height, pending }: { dish: ProtoDish; index: number; feel: Feel; position: SharedValue<number>; width: number; height: number; pending: React.ReactNode }) {
  const frame = useAnimatedStyle(() => {
    const d = index - position.value; // >0 still to come, <0 already passed
    if (feel === 'depth' && d > 0) {
      // Upcoming dishes wait underneath and rise as the top one leaves.
      return {
        zIndex: -index,
        opacity: interpolate(d, [0, 1, 2], [1, 0.45, 0], Extrapolation.CLAMP),
        transform: [{ translateX: d * 14 }, { scale: interpolate(d, [0, 1], [1, 0.9], Extrapolation.CLAMP) }],
      };
    }
    // For the stacked feels: a dish already passed goes fully off screen, so
    // its invisible card can't swallow taps meant for the one below.
    const gone = d <= -1;
    if (feel === 'toss') {
      // The top card is thrown off on an arc; the next one rises to meet you.
      const out = Math.max(0, -d);
      const wait = Math.max(0, d);
      return {
        zIndex: -index,
        opacity: wait > 1 ? 0 : 1,
        transform: [
          { translateX: gone ? -width * 3 : -out * width * 1.25 },
          { translateY: out * out * 90 },
          { rotate: `${-out * 14}deg` },
          { scale: 1 - Math.min(wait, 1) * 0.08 },
        ],
      };
    }
    if (feel === 'melt') {
      // Nothing travels: one dish dissolves into the next.
      return {
        zIndex: -index,
        opacity: d > 1 || gone ? 0 : d < 0 ? 1 + d : 1,
        transform: [{ translateX: gone ? -width * 3 : 0 }, { scale: 1 }],
      };
    }
    if (feel === 'cube') {
      const turn = Math.max(-1, Math.min(1, d));
      return {
        zIndex: -index,
        opacity: Math.abs(d) >= 1.5 ? 0 : 1,
        // Each face hinges on the edge it shares with its neighbour.
        transformOrigin: d > 0 ? 'left center' : 'right center',
        transform: [{ perspective: 1200 }, { translateX: d * (width + SIDE) }, { rotateY: `${turn * 70}deg` }],
      };
    }
    return { zIndex: -index, opacity: 1, transform: [{ translateX: d * (width + (feel === 'depth' ? SIDE + 4 : GAP)) }, { scale: 1 }] };
  });
  const photo = useAnimatedStyle(() => ({
    transform: [
      { translateX: feel === 'parallax' ? (position.value - index) * width * 0.25 : 0 },
      { scale: feel === 'melt' ? 1 + Math.min(1, Math.abs(index - position.value)) * 0.15 : 1 },
    ],
  }));
  const text = useAnimatedStyle(() => {
    const d = index - position.value;
    return {
      opacity: interpolate(Math.abs(d), [0, feel === 'melt' ? 0.5 : 1], [1, 0], Extrapolation.CLAMP),
      transform: [{ translateX: feel === 'parallax' ? d * 40 : 0 }],
    };
  });
  return (
    <Animated.View style={[local.slide, { width, height }, frame]}>
      {pending ?? (
        <Animated.View entering={FadeIn.duration(450)} style={StyleSheet.absoluteFill}>
          <Animated.View style={[StyleSheet.absoluteFill, photo]}>
            <Image source={dish.photo} style={card.photo} resizeMode="cover" />
          </Animated.View>
          <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.45)', 'transparent']} style={card.topShade} />
          <Animated.View style={[StyleSheet.absoluteFill, text]}>
            <Info dish={dish} bottom={BAR} />
          </Animated.View>
        </Animated.View>
      )}
    </Animated.View>
  );
}

// Stand-in for the country roulette, restyled in #29.
function EndSlide({ position, width, height, onRestart }: { position: SharedValue<number>; width: number; height: number; onRestart: () => void }) {
  const style = useAnimatedStyle(() => ({
    zIndex: -END,
    transform: [{ translateX: (END - position.value) * (width + GAP) }],
  }));
  return (
    <Animated.View style={[local.slide, card.end, { width, height }, style]}>
      <Text style={card.title}>That's all five</Text>
      <Text style={card.meta}>The roulette would go here.</Text>
      <Pressable accessibilityRole="button" style={[card.cook, card.endButton]} onPress={onRestart}>
        <Text style={card.cookText}>Start over</Text>
      </Pressable>
    </Animated.View>
  );
}

// One dish of the grid. At zoom 0 it sits exactly where its card is in the
// pager, so the card appears to shrink into place.
function Tile({ dish, index, current, position, zoom, width, height, onPick, pending, dealDelay }: { pending: boolean; dealDelay: number; dish: ProtoDish; index: number; current: number; position: SharedValue<number>; zoom: SharedValue<number>; width: number; height: number; onPick: (i: number) => void }) {
  const row = Math.floor(index / 2);
  const rowHeight = (height - BAR - GAP * 2) / 3;
  const half = (width - 16 * 2 - GAP) / 2;
  const to = {
    left: 16 + (index % 2) * (half + GAP),
    top: row * (rowHeight + GAP),
    width: index === DISHES.length - 1 ? width - 16 * 2 : half,
    height: rowHeight,
  };
  const box = useAnimatedStyle(() => {
    const z = zoom.value;
    const cardWidth = width - SIDE * 2;
    const fromLeft = SIDE + (index - position.value) * (cardWidth + GAP);
    return {
      left: interpolate(z, [0, 1], [fromLeft, to.left]),
      top: interpolate(z, [0, 1], [0, to.top]),
      width: interpolate(z, [0, 1], [cardWidth, to.width]),
      height: interpolate(z, [0, 1], [height, to.height]),
      borderRadius: interpolate(z, [0, 1], [24, 18]),
      zIndex: Math.round(position.value) === index ? 2 : 1,
    };
  });
  const big = useAnimatedStyle(() => ({ opacity: interpolate(zoom.value, [0, 0.35], [1, 0], Extrapolation.CLAMP) }));
  const small = useAnimatedStyle(() => ({ opacity: interpolate(zoom.value, [0.55, 1], [0, 1], Extrapolation.CLAMP) }));
  return (
    <Animated.View style={[local.tile, box]}>
      <Pressable accessibilityRole="button" style={local.fill} disabled={pending} onPress={() => onPick(index)}>
        <Image source={dish.photo} style={card.photo} resizeMode="cover" />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, big]}>
          <Info dish={dish} bottom={BAR} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, small]}>
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={card.shade} />
          <View style={local.label}>
            <Text style={local.name} numberOfLines={1}>{dish.short}</Text>
            <Text style={[local.sub, dish.missing.length > 0 && local.amber]}>
              {dish.minutes} min · {dish.missing.length ? `${dish.missing.length} missing` : 'all here'}
            </Text>
          </View>
          {index === current && !pending && <View style={local.ring} />}
        </Animated.View>
      </Pressable>
      {pending && (
        <Animated.View exiting={FlipOutEasyY.delay(dealDelay).duration(450)} style={StyleSheet.absoluteFill} pointerEvents="none">
          <FaceDown slow={false} small />
        </Animated.View>
      )}
    </Animated.View>
  );
}

const local = StyleSheet.create({
  fill: { flex: 1 },
  slide: { position: 'absolute', left: SIDE, top: 0, overflow: 'hidden', borderRadius: 24, backgroundColor: '#222' },
  tile: { position: 'absolute', overflow: 'hidden', backgroundColor: '#222' },
  label: { position: 'absolute', left: 12, right: 12, bottom: 10 },
  name: { fontFamily: FontFamily.bodySemiBold, fontSize: 15, color: '#fff' },
  sub: { fontFamily: FontFamily.body, fontSize: 12, color: '#E0E0E0' },
  amber: { color: '#FFB454' },
  ring: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 2, borderColor: '#fff', borderRadius: 18 },
  pill: { position: 'absolute', top: 10, alignSelf: 'center', paddingHorizontal: 14, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' },
  counter: { fontFamily: FontFamily.bodyBold, fontSize: 14, lineHeight: 34, color: '#fff' },
});
