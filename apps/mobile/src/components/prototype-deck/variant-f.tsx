// PROTOTYPE F2c-header — the card picked in #25: sideways, parallax, counter
// in its own band above.
import { useRef, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { DISHES, type ProtoDish } from './data';

const tick = () => Haptics.selectionAsync();

function useSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  return [size, (e: { nativeEvent: { layout: { width: number; height: number } } }) => setSize(e.nativeEvent.layout)] as const;
}

function Info({ dish, bottom }: { dish: ProtoDish; bottom: number }) {
  return (
    <>
      <LinearGradient pointerEvents="none" colors={['transparent', 'rgba(0,0,0,0.9)']} style={styles.shade} />
      <View style={[styles.info, { bottom }]}>
        <Text style={styles.title}>{dish.title}</Text>
        <Text style={styles.meta}>{dish.minutes} min · {dish.effort}</Text>
        <View style={styles.chips}>
          {dish.missing.map((n) => (
            <View key={n} style={[styles.chip, styles.chipMissing]}><Text style={[styles.chipText, styles.missingText]}>+ {n}</Text></View>
          ))}
          {dish.have.map((n) => (
            <View key={n} style={styles.chip}><Text style={styles.chipText}>✓ {n}</Text></View>
          ))}
        </View>
        <Pressable accessibilityRole="button" style={styles.cook} onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}>
          <Text style={styles.cookText}>Cook this</Text>
        </Pressable>
      </View>
    </>
  );
}

export interface CarouselControls {
  index: number; // DISHES.length means the end slide
  goTo: (index: number) => void;
}

// The picked card (F2c-header). Each #26 variant only adds its own way of
// moving on top, through `header`.
export function Carousel({ header }: { header: (controls: CarouselControls) => ReactNode }) {
  const [{ width, height }, onLayout] = useSize();
  const insets = useSafeAreaInsets();
  const side = 24;
  const gap = 10;
  const top = 56;
  const cardWidth = width - side * 2;
  const cardHeight = height - top - insets.bottom;
  const scroll = useRef<Animated.ScrollView>(null);
  const [index, setIndex] = useState(0);
  const position = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    position.value = e.contentOffset.x / (cardWidth + gap);
  });
  const settle = (i: number) => {
    setIndex(Math.max(0, Math.min(DISHES.length, i)));
    tick();
  };
  useAnimatedReaction(
    () => Math.round(position.value),
    (next, prev) => {
      if (prev !== null && next !== prev) runOnJS(settle)(next);
    },
  );
  // Jumps don't animate: flying past three cards reads as noise.
  const goTo = (i: number) => scroll.current?.scrollTo({ x: i * (cardWidth + gap), animated: false });
  return (
    <View style={[styles.fill, { paddingTop: top }]} onLayout={onLayout}>
      {width > 0 && (
        <Animated.ScrollView
          ref={scroll}
          horizontal
          snapToInterval={cardWidth + gap}
          disableIntervalMomentum
          decelerationRate="fast"
          scrollEventThrottle={16}
          onScroll={onScroll}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: side, gap }}
        >
          {DISHES.map((d, i) => (
            <Slide key={d.id} dish={d} index={i} position={position} width={cardWidth} height={cardHeight} radius={24} text={68} />
          ))}
          {/* Stand-in for the country roulette, restyled in #29. */}
          <View style={[styles.card, styles.end, { width: cardWidth, height: cardHeight, borderRadius: 24 }]}>
            <Text style={styles.title}>That's all five</Text>
            <Text style={styles.meta}>The roulette would go here.</Text>
            <Pressable accessibilityRole="button" style={[styles.cook, styles.endButton]} onPress={() => goTo(0)}>
              <Text style={styles.cookText}>Start over</Text>
            </Pressable>
          </View>
        </Animated.ScrollView>
      )}
      {header({ index, goTo })}
    </View>
  );
}

// Parallax: the photo drifts slower than its frame and the text trails it.
function Slide({ dish, index, position, width, height, radius, text }: { dish: ProtoDish; index: number; position: SharedValue<number>; width: number; height: number; radius: number; text: number }) {
  const photo = useAnimatedStyle(() => ({
    transform: [{ translateX: (position.value - index) * width * 0.55 }],
  }));
  const trail = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(index - position.value), [0, 0.6], [1, 0], Extrapolation.CLAMP),
    transform: [{ translateX: (index - position.value) * 90 }],
  }));
  return (
    <View style={[styles.card, { width, height, borderRadius: radius }]}>
      <Animated.View style={[StyleSheet.absoluteFill, photo]}>
        <Image source={dish.photo} style={styles.photo} resizeMode="cover" />
      </Animated.View>
      {/* Keeps the back button and status bar readable over bright photos. */}
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.45)', 'transparent']} style={styles.topShade} />
      <Animated.View style={[StyleSheet.absoluteFill, trail]}>
        <Info dish={dish} bottom={text} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  photo: { position: 'absolute', width: '100%', height: '100%' },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%' },
  info: { position: 'absolute', left: 20, right: 20, gap: 8 },
  title: { fontFamily: FontFamily.heading, fontSize: 30, lineHeight: 36, color: '#fff' },
  meta: { fontFamily: FontFamily.body, fontSize: 15, color: '#E8E8E8' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.18)' },
  chipMissing: { backgroundColor: 'rgba(0,0,0,0.4)', borderWidth: 1.5, borderColor: '#FFB454' },
  chipText: { fontFamily: FontFamily.bodySemiBold, fontSize: 12, color: '#fff' },
  missingText: { color: '#FFB454' },
  cook: { height: 52, marginTop: 6, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  cookText: { fontFamily: FontFamily.bodyBold, fontSize: 16, color: '#111' },
  end: { alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  endButton: { alignSelf: 'stretch' },
  topShade: { position: 'absolute', top: 0, left: 0, right: 0, height: 130 },
  card: { overflow: 'hidden', backgroundColor: '#222' },
});
