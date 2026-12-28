// PROTOTYPE D — "La rueda": a fileteado-painted wheel turned with the thumb.
// Five detents with a haptic click; the dish at the top is the one you're on.
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { DISHES } from './data';

const STEP = 360 / DISHES.length;
const RED = '#C5362B';
const GOLD = '#F2C14E';
const TEAL = '#1F8A78';
const CREAM = '#FFF1D0';

// One scroll-and-leaf flourish in a 120x60 box, mirrored to build symmetry.
const SCROLL = 'M0 30 C20 0 55 0 62 22 C68 42 40 48 36 32 C34 22 46 18 50 26 M0 30 C25 52 70 62 110 38 M70 44 C78 30 96 30 112 22 C100 40 86 50 70 44';

// Mirrored by rewriting the path's x coordinates (every pair is "x y").
const shift = (sign: number) => SCROLL.replace(/(\d+) (\d+)/g, (_, x, y) => `${sign * (Number(x) + 4)} ${y}`);
const SCROLL_RIGHT = shift(1);
const SCROLL_LEFT = shift(-1);

function Flourish({ width, color }: { width: number; color: string }) {
  return (
    <Svg width={width} height={width / 4} viewBox="-124 -4 248 70">
      {[SCROLL_RIGHT, SCROLL_LEFT].map((d) => (
        <G key={d}>
          <Path d={d} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Path d={d} stroke={CREAM} strokeWidth={1.2} fill="none" strokeLinecap="round" />
        </G>
      ))}
      <Circle cx={0} cy={30} r={8} fill={GOLD} />
    </Svg>
  );
}

export function VariantD() {
  const { width } = useWindowDimensions();
  const R = width * 0.72;
  const rotation = useSharedValue(0);
  const start = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const dish = DISHES[index];

  const click = (i: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIndex(i);
  };
  useAnimatedReaction(
    () => ((Math.round(-rotation.value / STEP) % DISHES.length) + DISHES.length) % DISHES.length,
    (next, prev) => {
      if (prev !== null && next !== prev) runOnJS(click)(next);
    },
  );

  const pan = Gesture.Pan()
    .onStart(() => {
      start.value = rotation.value;
    })
    .onUpdate((e) => {
      rotation.value = start.value + (e.translationX / R) * 75;
    })
    .onEnd((e) => {
      const projected = rotation.value + (e.velocityX / R) * 12;
      rotation.value = withSpring(Math.round(projected / STEP) * STEP, { damping: 18, stiffness: 110 });
    });

  const wheel = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

  return (
    <View style={styles.page}>
      <View style={styles.sign}>
        <Flourish width={width * 0.72} color={RED} />
        <Text style={styles.title} numberOfLines={2}>{dish.title}</Text>
        <Text style={styles.meta}>{dish.minutes} min · {dish.effort}</Text>
        <Text style={[styles.flag, dish.missing.length > 0 && styles.flagMissing]}>
          {dish.missing.length ? `Nola: ${dish.missing.join(', ')}` : '¡La tenés completa!'}
        </Text>
        <Text style={styles.have}>Late: {dish.have.join(' · ')}</Text>
      </View>

      <GestureDetector gesture={pan}>
        <View style={[styles.stage, { height: R + 110 }]}>
          <View style={[styles.pointer, { left: width / 2 - 14 }]} />
          <Animated.View style={[{ position: 'absolute', top: 16, left: width / 2 - R, width: R * 2, height: R * 2 }, wheel]}>
            <Svg width={R * 2} height={R * 2}>
              <Circle cx={R} cy={R} r={R - 2} fill={TEAL} stroke={GOLD} strokeWidth={4} />
              <Circle cx={R} cy={R} r={R - 12} fill="none" stroke={CREAM} strokeWidth={1.5} />
              <Circle cx={R} cy={R} r={R * 0.34} fill={RED} stroke={GOLD} strokeWidth={5} />
              {DISHES.map((d, i) => (
                <G key={d.id} rotation={i * STEP + STEP / 2} origin={`${R}, ${R}`}>
                  <Line x1={R} y1={R * 0.66} x2={R} y2={14} stroke={GOLD} strokeWidth={3} />
                  <Path d={SCROLL} transform={`translate(${R} ${R * 0.62}) rotate(-90) scale(0.7) translate(0 -30)`} stroke={CREAM} strokeWidth={3} fill="none" />
                </G>
              ))}
            </Svg>
            {DISHES.map((d, i) => {
              const a = (i * STEP * Math.PI) / 180;
              const r = R * 0.66;
              const size = R * 0.52;
              return (
                <View
                  key={d.id}
                  style={{
                    position: 'absolute',
                    width: size,
                    height: size,
                    left: R + r * Math.sin(a) - size / 2,
                    top: R - r * Math.cos(a) - size / 2,
                    transform: [{ rotate: `${i * STEP}deg` }],
                  }}
                >
                  <Image source={d.photo} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 5, borderColor: CREAM }} />
                </View>
              );
            })}
          </Animated.View>
          <Pressable
            accessibilityRole="button"
            onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
            style={[styles.hub, { left: width / 2 - 56, top: R * 0.76 }]}
          >
            <Text style={styles.hubText}>Cocino{'\n'}esta</Text>
          </Pressable>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#161C2E', overflow: 'hidden' },
  sign: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingTop: 40 },
  title: { fontFamily: FontFamily.heading, fontSize: 26, lineHeight: 32, textAlign: 'center', color: GOLD, textShadowColor: RED, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0, marginTop: 8 },
  meta: { fontFamily: FontFamily.body, color: CREAM, fontSize: 13, marginTop: 4 },
  flag: { fontFamily: FontFamily.bodyBold, color: '#7FD6B8', marginTop: 8 },
  flagMissing: { color: '#FFB454' },
  have: { fontFamily: FontFamily.body, color: '#AEB6CF', fontSize: 13, marginTop: 4, textAlign: 'center' },
  stage: { overflow: 'hidden', marginBottom: 56 },
  pointer: { position: 'absolute', top: 0, zIndex: 2, width: 0, height: 0, borderLeftWidth: 14, borderRightWidth: 14, borderTopWidth: 26, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: GOLD },
  hub: { position: 'absolute', width: 112, height: 112, borderRadius: 56, backgroundColor: CREAM, borderWidth: 4, borderColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  hubText: { fontFamily: FontFamily.heading, color: RED, textAlign: 'center', fontSize: 17 },
});
