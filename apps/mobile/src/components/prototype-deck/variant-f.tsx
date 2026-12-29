// PROTOTYPE F2 — peeking cards was picked but the transition felt off. The
// original plus three transitions; the new ones move one dish per swipe.
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BAR_SPACE, DISHES, type ProtoDish } from './data';

const LAST = DISHES.length - 1;
const GAP = 10;
const tick = () => Haptics.selectionAsync();

function useSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  return [size, (e: { nativeEvent: { layout: { width: number; height: number } } }) => setSize(e.nativeEvent.layout)] as const;
}

// Click once each time a different dish becomes the closest one.
function useTick(position: SharedValue<number>) {
  useAnimatedReaction(
    () => Math.round(position.value),
    (next, prev) => {
      if (prev !== null && next !== prev) runOnJS(tick)();
    },
  );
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

// F2 as first shown: the photo becomes a tall card and the neighbours peek in from the sides.
export function Flat() {
  const [{ width, height }, onLayout] = useSize();
  const cardWidth = width - 48;
  return (
    <View style={[styles.fill, styles.peek]} onLayout={onLayout}>
      {width > 0 && (
        <ScrollView
          horizontal
          snapToInterval={cardWidth + 10}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: 10 }}
          onMomentumScrollEnd={() => Haptics.selectionAsync()}
        >
          {DISHES.map((d) => (
            <View key={d.id} style={[styles.card, { width: cardWidth, height: height - 56 - BAR_SPACE + 20 }]}>
              <Image source={d.photo} style={styles.photo} resizeMode="cover" />
              <Info dish={d} bottom={18} />
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

type Motion = 'zoom' | 'parallax';

function Carousel({ motion }: { motion: Motion }) {
  const [{ width, height }, onLayout] = useSize();
  const cardWidth = width - 48;
  const position = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    position.value = e.contentOffset.x / (cardWidth + GAP);
  });
  useTick(position);
  return (
    <View style={[styles.fill, styles.peek]} onLayout={onLayout}>
      {width > 0 && (
        <Animated.ScrollView
          horizontal
          snapToInterval={cardWidth + GAP}
          disableIntervalMomentum
          decelerationRate="fast"
          scrollEventThrottle={16}
          onScroll={onScroll}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: GAP }}
        >
          {DISHES.map((d, i) => (
            <Slide key={d.id} dish={d} index={i} position={position} motion={motion} width={cardWidth} height={height - 56 - BAR_SPACE + 20} />
          ))}
        </Animated.ScrollView>
      )}
    </View>
  );
}

function Slide({ dish, index, position, motion, width, height }: { dish: ProtoDish; index: number; position: SharedValue<number>; motion: Motion; width: number; height: number }) {
  const card = useAnimatedStyle(() => {
    if (motion !== 'zoom') return {};
    const away = Math.abs(index - position.value);
    return {
      opacity: interpolate(away, [0, 1], [1, 0.45], Extrapolation.CLAMP),
      // Neighbours shrink, then slide back in so they still peek.
      transform: [
        { translateX: -Math.max(-1, Math.min(1, index - position.value)) * width * 0.06 },
        { scale: interpolate(away, [0, 1], [1, 0.9], Extrapolation.CLAMP) },
      ],
    };
  });
  // Parallax: the photo drifts slower than its frame and the text trails it.
  const photo = useAnimatedStyle(() => ({
    transform: [{ translateX: motion === 'parallax' ? (position.value - index) * width * 0.55 : 0 }],
  }));
  const text = useAnimatedStyle(() => {
    if (motion !== 'parallax') return {};
    return {
      opacity: interpolate(Math.abs(index - position.value), [0, 0.6], [1, 0], Extrapolation.CLAMP),
      transform: [{ translateX: (index - position.value) * 90 }],
    };
  });
  return (
    <Animated.View style={[styles.card, { width, height }, card]}>
      <Animated.View style={[StyleSheet.absoluteFill, photo]}>
        <Image source={dish.photo} style={styles.photo} resizeMode="cover" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, text]}>
        <Info dish={dish} bottom={18} />
      </Animated.View>
    </Animated.View>
  );
}

export const Zoom = () => <Carousel motion="zoom" />;
export const Parallax = () => <Carousel motion="parallax" />;

// A pile of cards: swipe left and the top one flies off; swipe right and the
// previous one comes back onto the pile.
export function Stack() {
  const [{ width, height }, onLayout] = useSize();
  const position = useSharedValue(0);
  const start = useSharedValue(0);
  useTick(position);
  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onStart(() => {
      start.set(Math.round(position.get()));
    })
    .onUpdate((e) => {
      const to = start.get() - e.translationX / width;
      // Resist past either end.
      position.set(to < 0 ? to * 0.2 : to > LAST ? LAST + (to - LAST) * 0.2 : to);
    })
    .onEnd((e) => {
      const flung = e.translationX + e.velocityX * 0.2;
      const step = flung < -width * 0.3 ? 1 : flung > width * 0.3 ? -1 : 0;
      const to = Math.max(0, Math.min(LAST, start.get() + step));
      position.set(withSpring(to, { damping: 20, stiffness: 160, velocity: -e.velocityX / width }));
    });
  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.fill, styles.peek]} onLayout={onLayout}>
        {width > 0 &&
          DISHES.map((d, i) => (
            <Leaf key={d.id} dish={d} index={i} position={position} width={width} height={height - 56 - BAR_SPACE + 20} />
          ))}
      </View>
    </GestureDetector>
  );
}

function Leaf({ dish, index, position, width, height }: { dish: ProtoDish; index: number; position: SharedValue<number>; width: number; height: number }) {
  const style = useAnimatedStyle(() => {
    const d = index - position.value;
    const behind = Math.max(0, Math.min(d, 2));
    return {
      opacity: d > 2.5 ? 0 : 1,
      transform: [
        { translateX: d < 0 ? d * width * 1.1 : behind * 28 },
        { rotate: `${Math.min(0, d) * 9}deg` },
        { scale: 1 - behind * 0.06 },
      ],
    };
  });
  return (
    <Animated.View style={[styles.card, styles.leaf, { width: width - 48, height, zIndex: DISHES.length - index }, style]}>
      <Image source={dish.photo} style={styles.photo} resizeMode="cover" />
      <Info dish={dish} bottom={18} />
    </Animated.View>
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
  leaf: { position: 'absolute', top: 56, left: 24, borderWidth: 1, borderColor: '#333' },
  peek: { paddingTop: 56 },
  card: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#222' },
});
