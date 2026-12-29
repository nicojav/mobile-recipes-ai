// PROTOTYPE F2c — parallax was picked. Same motion at three card sizes, to use
// more of the black around the card.
import { useState } from 'react';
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
import { BAR_SPACE, DISHES, type ProtoDish } from './data';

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

type Size = 'current' | 'tall' | 'header';

function Carousel({ size }: { size: Size }) {
  const [{ width, height }, onLayout] = useSize();
  const insets = useSafeAreaInsets();
  // side = margin around the centred card; the next card peeks by side - gap.
  const { side, gap, top, bottom, text, radius } = {
    current: { side: 24, gap: 10, top: 56, bottom: BAR_SPACE - 20, text: 18, radius: 24 },
    // Back button sits on the photo; the card reaches behind the prototype bar.
    tall: { side: 16, gap: 6, top: 4, bottom: insets.bottom, text: 68, radius: 28 },
    // Keeps the header band (back + counter); only the bottom grows.
    header: { side: 24, gap: 10, top: 56, bottom: insets.bottom, text: 68, radius: 24 },
  }[size];
  const cardWidth = width - side * 2;
  const [index, setIndex] = useState(0);
  const position = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    position.value = e.contentOffset.x / (cardWidth + gap);
  });
  const settle = (i: number) => {
    setIndex(Math.max(0, Math.min(DISHES.length - 1, i)));
    tick();
  };
  useAnimatedReaction(
    () => Math.round(position.value),
    (next, prev) => {
      if (prev !== null && next !== prev) runOnJS(settle)(next);
    },
  );
  return (
    <View style={[styles.fill, { paddingTop: top, }]} onLayout={onLayout}>
      {size === 'header' && (
        <Text style={styles.counter}>{index + 1} of {DISHES.length}</Text>
      )}
      {width > 0 && (
        <Animated.ScrollView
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
            <Slide key={d.id} dish={d} index={i} position={position} width={cardWidth} height={height - top - bottom} radius={radius} text={text} />
          ))}
        </Animated.ScrollView>
      )}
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

export const Current = () => <Carousel size="current" />;
export const Tall = () => <Carousel size="tall" />;
export const Header = () => <Carousel size="header" />;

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
  counter: { position: 'absolute', top: 18, alignSelf: 'center', fontFamily: FontFamily.bodyBold, fontSize: 14, color: '#fff' },
  topShade: { position: 'absolute', top: 0, left: 0, right: 0, height: 130 },
  card: { overflow: 'hidden', backgroundColor: '#222' },
});
