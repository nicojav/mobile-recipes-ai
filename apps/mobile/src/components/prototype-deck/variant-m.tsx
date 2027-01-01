// PROTOTYPE (wayfinder ticket #26) — spring pager with soft parallax (picked),
// plus a zoom out where the card itself shrinks into the grid.
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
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
  useDerivedValue,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import type { GestureType } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { DISHES, type ProtoDish } from './data';
import { Info, styles as card } from './variant-f';
import { FaceDown, type WaitingProps } from './variant-l';

export const SIDE = 24;
const GAP = 10;
export const TOP = 56;
export const BAR = 68; // the pink prototype switcher
const END = DISHES.length; // position of the end slide

// The grid's layout, switched from the pink bar: 'mixed' is two, two and one
// wide; 'card' keeps every tile the same shape as the card (three and two).
export const GridShape = createContext<'mixed' | 'card'>('mixed');

// Critically damped: settles without a bounce or a hard stop.
const PAGE = { damping: 26, stiffness: 170, mass: 0.9 };
const ZOOM = { damping: 24, stiffness: 190, mass: 0.9 };

const tick = () => Haptics.selectionAsync();
const thump = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

interface DeckProps {
  ready: number; // how many dishes have arrived
  slow: boolean;
  Waiting: ComponentType<WaitingProps>;
  deal?: boolean; // #27 L4: the first wait is the grid itself
  rise?: GestureType; // #28 D2: swipe up on the card
  onIndex?: (i: number) => void;
}

export function Deck({ ready, slow, Waiting, deal, rise, onIndex }: DeckProps) {
  const insets = useSafeAreaInsets();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(!!deal);
  const position = useSharedValue(0); // which dish, fractional while dragging
  const zoom = useSharedValue(deal ? 1 : 0); // 0 = card, 1 = grid
  const start = useSharedValue(0);
  const grab = useSharedValue(0); // finger travel used up before the drag was recognised
  const hero = useSharedValue(0); // the dish that shrinks into, or grows out of, the grid

  const cardWidth = width - SIDE * 2;
  const cardHeight = height - TOP - insets.bottom;
  const step = cardWidth + GAP;

  const settle = (i: number) => {
    setIndex(i);
    onIndex?.(i);
    tick();
  };
  useAnimatedReaction(
    () => Math.max(0, Math.min(END, Math.round(position.value))),
    (next, prev) => {
      if (prev !== null && next !== prev) runOnJS(settle)(next);
    },
  );

  const atEnd = index >= END;
  const page = useMemo(() => Gesture.Pan()
    .enabled(!open)
    .activeOffsetX([-10, 10])
    .failOffsetY([-15, 15])
    .onStart((e) => {
      start.value = position.value;
      grab.value = e.translationX;
    })
    .onUpdate((e) => {
      const next = start.value - (e.translationX - grab.value) / step;
      // Rubber band past either end.
      position.value = next < 0 ? next * 0.3 : next > END ? END + (next - END) * 0.3 : next;
    })
    .onEnd((e) => {
      // Where the finger was heading, at most one dish from where it began.
      const projected = position.value - (e.velocityX * 0.18) / step;
      const from = Math.round(start.value);
      const target = Math.max(0, Math.min(END, Math.max(from - 1, Math.min(from + 1, Math.round(projected)))));
      position.value = withSpring(target, { ...PAGE, velocity: -e.velocityX / step });
    }), [open, step, position, start, grab]);

  const pull = useMemo(() => Gesture.Pan()
    .enabled(!open && !atEnd)
    .activeOffsetY(15)
    .failOffsetX([-15, 15])
    .onStart((e) => {
      grab.value = e.translationY;
      hero.value = Math.round(position.value);
    })
    .onUpdate((e) => {
      zoom.value = Math.max(0, Math.min(1, (e.translationY - grab.value) / 260));
    })
    .onEnd((e) => {
      const commit = zoom.value > 0.35 || e.velocityY > 700;
      zoom.value = withSpring(commit ? 1 : 0, { ...ZOOM, velocity: e.velocityY / 260 });
      if (commit) {
        runOnJS(setOpen)(true);
        runOnJS(thump)();
      }
    }), [open, atEnd, zoom, grab, hero, position]);

  const show = () => {
    thump();
    setOpen(true);
    hero.value = index;
    zoom.value = withSpring(1, ZOOM);
  };
  const dealt = useRef(false); // a card has already been opened
  const pick = useCallback((i: number) => {
    dealt.current = true;
    thump();
    setOpen(false);
    setIndex(i);
    onIndex?.(i);
    // The pager is hidden while the grid is up, so it can move unseen.
    position.value = i;
    hero.value = i;
    zoom.value = withSpring(0, { ...ZOOM, overshootClamping: true });
  }, [position, zoom, hero, onIndex]);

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
        <GestureDetector gesture={rise && !open && !atEnd ? Gesture.Race(page, pull, rise) : Gesture.Race(page, pull)}>
          <View style={{ width, height: cardHeight }}>
            <Animated.View style={[StyleSheet.absoluteFill, pager]} pointerEvents={open ? 'none' : 'auto'}>
              {DISHES.map((d, i) => (
                <Slide key={d.id} dish={d} index={i} position={position} width={cardWidth} height={cardHeight} pending={i >= ready} compact={ready > 0} slow={slow} Waiting={Waiting} />
              ))}
              <EndSlide position={position} width={cardWidth} height={cardHeight} onRestart={() => (position.value = withSpring(0, PAGE))} />
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, grid]} pointerEvents={open ? 'auto' : 'none'}>
              {DISHES.map((d, i) => (
                <Tile key={d.id} dish={d} index={i} isCurrent={i === index} position={position} zoom={zoom} hero={hero} width={width} height={cardHeight} onPick={pick} pending={i >= ready} dealDelay={deal ? (i < 2 ? i : i - 2) * 160 : 0} />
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

const Slide = memo(function Slide({ dish, index, position, width, height, pending, compact, slow, Waiting }: { dish: ProtoDish; index: number; position: SharedValue<number>; width: number; height: number; pending: boolean; compact: boolean; slow: boolean; Waiting: ComponentType<WaitingProps> }) {
  // Only transforms and opacity change per frame: nothing here triggers layout.
  const frame = useAnimatedStyle(() => ({ transform: [{ translateX: (index - position.value) * (width + GAP) }] }));
  const photo = useAnimatedStyle(() => ({ transform: [{ translateX: (position.value - index) * width * 0.25 }] }));
  const text = useAnimatedStyle(() => {
    const d = index - position.value;
    return {
      opacity: interpolate(Math.abs(d), [0, 1], [1, 0], Extrapolation.CLAMP),
      transform: [{ translateX: d * 40 }],
    };
  });
  return (
    <Animated.View style={[local.slide, { width, height, zIndex: -index }, frame]}>
      {pending ? (
        <Waiting slow={slow} compact={compact} />
      ) : (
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
});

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

// One dish of the grid. Only the hero travels: at zoom 0 it sits exactly where
// its card is in the pager, so the card appears to shrink into place. The other
// four fade in and out where they are.
//
// Nothing here changes layout while zooming. The tile stays card-sized and is
// scaled down to its grid slot; what's inside is scaled back the other way so
// it never looks squashed.
const Tile = memo(function Tile({ dish, index, isCurrent, position, zoom, hero, width, height, onPick, pending, dealDelay }: { pending: boolean; dealDelay: number; dish: ProtoDish; index: number; isCurrent: boolean; position: SharedValue<number>; zoom: SharedValue<number>; hero: SharedValue<number>; width: number; height: number; onPick: (i: number) => void }) {
  const cardWidth = width - SIDE * 2;
  const shape = useContext(GridShape);
  let to;
  if (shape === 'card') {
    const scale = Math.min((width - 16 * 2 - GAP * 2) / 3 / cardWidth, (height - BAR - GAP) / 2 / height);
    const w = cardWidth * scale;
    const h = height * scale;
    const [row, column, columns] = index < 3 ? [0, index, 3] : [1, index - 3, 2];
    to = {
      left: (width - columns * w - (columns - 1) * GAP) / 2 + column * (w + GAP),
      top: (height - BAR - h * 2 - GAP) / 2 + row * (h + GAP),
      width: w,
      height: h,
    };
  } else {
    const rowHeight = (height - BAR - GAP * 2) / 3;
    const half = (width - 16 * 2 - GAP) / 2;
    to = {
      left: 16 + (index % 2) * (half + GAP),
      top: Math.floor(index / 2) * (rowHeight + GAP),
      width: index === DISHES.length - 1 ? width - 16 * 2 : half,
      height: rowHeight,
    };
  }
  // The photo is square and card-tall; this is how small it can get and still
  // cover the grid slot.
  const cover = Math.max(to.width, to.height) / height;

  // Where the tile is at this point of the zoom, as a rectangle.
  // A derived value, not a helper function: Reanimated would not see the shared
  // values inside a function, and the styles would never update.
  const rect = useDerivedValue(() => {
    const z = zoom.value;
    const sx = to.width / cardWidth;
    const sy = to.height / height;
    if (hero.value !== index) {
      // Not travelling: settle into its own slot while fading.
      const p = interpolate(z, [0, 1], [0.88, 1]);
      return {
        z: 1,
        left: to.left + (to.width * (1 - p)) / 2,
        top: to.top + (to.height * (1 - p)) / 2,
        sx: sx * p,
        sy: sy * p,
        fade: interpolate(z, [0.3, 1], [0, 1], Extrapolation.CLAMP),
        layer: 1,
      };
    }
    // At rest the grid is invisible: a constant keeps swipes from touching it.
    const fromLeft = z <= 0.001 ? SIDE : SIDE + (index - position.value) * (cardWidth + GAP);
    return {
      z,
      left: interpolate(z, [0, 1], [fromLeft, to.left]),
      top: interpolate(z, [0, 1], [0, to.top]),
      sx: interpolate(z, [0, 1], [1, sx]),
      sy: interpolate(z, [0, 1], [1, sy]),
      fade: 1,
      layer: 2,
    };
  });

  const box = useAnimatedStyle(() => {
    const r = rect.value;
    return {
      opacity: r.fade,
      zIndex: r.layer,
      borderRadius: interpolate(r.z, [0, 1], [24, 18]) / Math.sqrt(r.sx * r.sy),
      transform: [
        // Scaling is around the centre, so move centre to centre.
        { translateX: r.left + (cardWidth * r.sx) / 2 - (SIDE + cardWidth / 2) },
        { translateY: r.top + (height * r.sy) / 2 - height / 2 },
        { scaleX: r.sx },
        { scaleY: r.sy },
      ],
    };
  });
  const photo = useAnimatedStyle(() => {
    const r = rect.value;
    const k = interpolate(r.z, [0, 1], [1, cover]);
    return { transform: [{ scaleX: k / r.sx }, { scaleY: k / r.sy }] };
  });
  // The card's text shrinks evenly and stays on the bottom edge as it fades.
  const big = useAnimatedStyle(() => {
    const r = rect.value;
    return { opacity: interpolate(r.z, [0, 0.35], [1, 0], Extrapolation.CLAMP), transform: [{ scaleY: r.sx / r.sy }] };
  });
  const back = useAnimatedStyle(() => {
    const r = rect.value;
    const m = Math.max(r.sx, r.sy);
    return { transform: [{ scaleX: m / r.sx }, { scaleY: m / r.sy }] };
  });
  // The tile's own label rides the bottom-left corner of the shrinking photo.
  const small = useAnimatedStyle(() => {
    const r = rect.value;
    return {
      opacity: r.fade * interpolate(r.z, [0.55, 1], [0, 1], Extrapolation.CLAMP),
      zIndex: r.layer,
      transform: [{ translateX: r.left - to.left }, { translateY: r.top + height * r.sy - to.top - to.height }],
    };
  });

  return (
    <>
      <Animated.View style={[local.tile, { left: SIDE, top: 0, width: cardWidth, height }, box]}>
        <Pressable accessibilityRole="button" accessibilityLabel={dish.title} style={local.fill} disabled={pending} onPress={() => onPick(index)}>
          <Animated.View style={[{ position: 'absolute', top: 0, left: (cardWidth - height) / 2, width: height, height }, photo]}>
            <Image source={dish.photo} style={card.photo} resizeMode="cover" />
          </Animated.View>
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, local.fromBottom, big]}>
            <Info dish={dish} bottom={BAR} />
          </Animated.View>
        </Pressable>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, back]}>
          {pending && (
            <Animated.View exiting={FlipOutEasyY.delay(dealDelay).duration(450)} style={StyleSheet.absoluteFill}>
              <FaceDown slow={false} small />
            </Animated.View>
          )}
        </Animated.View>
      </Animated.View>
      {!pending && (
        <Animated.View pointerEvents="none" style={[local.tileLabel, to, small]}>
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={card.shade} />
          <View style={local.label}>
            <Text style={local.name} numberOfLines={2}>{dish.short}</Text>
            <Text style={[local.sub, dish.missing.length > 0 && local.amber]}>
              {dish.minutes} min · {dish.missing.length ? `${dish.missing.length} missing` : 'all here'}
            </Text>
          </View>
          {isCurrent && <View style={local.ring} />}
        </Animated.View>
      )}
    </>
  );
});

const local = StyleSheet.create({
  fill: { flex: 1 },
  slide: { position: 'absolute', left: SIDE, top: 0, overflow: 'hidden', borderRadius: 24, backgroundColor: '#222' },
  tile: { position: 'absolute', overflow: 'hidden', backgroundColor: '#222' },
  tileLabel: { position: 'absolute', overflow: 'hidden', borderRadius: 18 },
  fromBottom: { transformOrigin: 'bottom' },
  label: { position: 'absolute', left: 12, right: 12, bottom: 10 },
  name: { fontFamily: FontFamily.bodySemiBold, fontSize: 15, color: '#fff' },
  sub: { fontFamily: FontFamily.body, fontSize: 12, color: '#E0E0E0' },
  amber: { color: '#FFB454' },
  ring: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 2, borderColor: '#fff', borderRadius: 18 },
  pill: { position: 'absolute', top: 10, alignSelf: 'center', paddingHorizontal: 14, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' },
  counter: { fontFamily: FontFamily.bodyBold, fontSize: 14, lineHeight: 34, color: '#fff' },
});
