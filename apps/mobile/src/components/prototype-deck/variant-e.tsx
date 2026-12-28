// PROTOTYPE E — "La mesada": overhead counter, no dish photos. The same drawn
// ingredients rearrange into each dish as you scrub the bottom strip.
import { useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { DISHES, KITCHEN, missingLabel } from './data';
import { IngredientArt } from './ingredient-art';

const ALL = [...KITCHEN, ...new Set(DISHES.flatMap((d) => d.missing))];
const SIZE = 82;

type Spot = { x: number; y: number; scale: number; opacity: number };

function layout(width: number, height: number): Record<string, Spot[]> {
  const cx = width / 2;
  const cy = height * 0.5;
  return Object.fromEntries(
    ALL.map((name, k) => [
      name,
      DISHES.map((dish): Spot => {
        const used = [...dish.have, ...dish.missing];
        const at = used.indexOf(name);
        if (at >= 0) {
          const a = (at / used.length) * Math.PI * 2 - Math.PI / 2;
          return { x: cx + Math.cos(a) * width * 0.34, y: cy + Math.sin(a) * height * 0.28, scale: 1.15, opacity: 1 };
        }
        // Unused: pushed to the counter's edges. Missing ones are simply absent.
        const i = KITCHEN.indexOf(name);
        const t = (k / KITCHEN.length) * Math.PI * 2 + 0.2;
        return { x: cx + Math.cos(t) * width * 0.56, y: cy + Math.sin(t) * height * 0.45, scale: 0.6, opacity: i < 0 ? 0 : 0.28 };
      }),
    ]),
  );
}

export function VariantE() {
  const { width, height } = useWindowDimensions();
  const boardHeight = height - 300;
  const spots = layout(width, boardHeight);
  const progress = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const dish = DISHES[index];
  const STRIP = width - 48;

  const settle = (i: number) => {
    Haptics.selectionAsync();
    setIndex(i);
  };
  useAnimatedReaction(
    () => Math.round(progress.value),
    (next, prev) => {
      if (prev !== null && next !== prev) runOnJS(settle)(Math.max(0, Math.min(DISHES.length - 1, next)));
    },
  );
  const at = (x: number) => {
    'worklet';
    return Math.max(0, Math.min(DISHES.length - 1, (x / STRIP) * DISHES.length - 0.5));
  };
  const pan = Gesture.Pan()
    .minDistance(0)
    .onUpdate((e) => {
      progress.set(at(e.x));
    })
    .onFinalize((e) => {
      progress.set(withSpring(Math.round(at(e.x)), { damping: 18 }));
    });

  return (
    <View style={styles.counter}>
      {Array.from({ length: 9 }, (_, i) => (
        <View key={i} style={[styles.plank, { top: i * 110 }]} />
      ))}
      <View style={styles.header}>
        <Text style={styles.count}>{index + 1} de {DISHES.length}</Text>
      </View>
      <View style={{ height: boardHeight }}>
        {ALL.map((name) => (
          <Piece key={name} name={name} spots={spots[name]} progress={progress} missing={!KITCHEN.includes(name)} />
        ))}
        <View style={[styles.label, { top: boardHeight * 0.5 - 62, left: width / 2 - 90 }]}>
          <Text style={styles.title}>{dish.title}</Text>
          <Text style={styles.meta}>{dish.minutes} min · {dish.effort}</Text>
          <Text style={[styles.flag, dish.missing.length > 0 && styles.flagMissing]}>{missingLabel(dish)}</Text>
        </View>
      </View>
      <GestureDetector gesture={pan}>
        <View style={[styles.strip, { width: STRIP }]}>
          {DISHES.map((d, i) => (
            <View key={d.id} style={styles.stop}>
              <View style={[styles.dot, i === index && styles.dotOn, d.missing.length > 0 && styles.dotMissing]} />
              <Text style={[styles.stopText, i === index && styles.stopTextOn]}>{d.minutes}′</Text>
            </View>
          ))}
        </View>
      </GestureDetector>
      <Text style={styles.hint}>deslizá el dedo por la tira</Text>
    </View>
  );
}

function Piece({ name, spots, progress, missing }: { name: string; spots: Spot[]; progress: SharedValue<number>; missing: boolean }) {
  const style = useAnimatedStyle(() => {
    const p = Math.max(0, Math.min(spots.length - 1, progress.value));
    const a = spots[Math.floor(p)];
    const b = spots[Math.ceil(p)];
    const f = p - Math.floor(p);
    const mix = (u: number, v: number) => u + (v - u) * f;
    return {
      opacity: mix(a.opacity, b.opacity),
      transform: [
        { translateX: mix(a.x, b.x) - SIZE / 2 },
        { translateY: mix(a.y, b.y) - SIZE / 2 },
        { scale: mix(a.scale, b.scale) },
      ],
    };
  });
  return (
    <Animated.View style={[styles.piece, style]}>
      <View style={[styles.art, missing && styles.artMissing]}>
        <View style={{ opacity: missing ? 0.3 : 1 }}>
          <IngredientArt name={name} size={SIZE - 26} />
        </View>
      </View>
      <Text style={[styles.pieceText, missing && { color: '#8A5A06' }]} numberOfLines={1}>{name}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  counter: { flex: 1, backgroundColor: '#D9B98C', overflow: 'hidden' },
  plank: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: '#C6A373' },
  header: { height: 56, alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: FontFamily.bodyBold, color: '#5A3F1F' },
  piece: { position: 'absolute', width: SIZE, height: SIZE, alignItems: 'center' },
  art: { width: SIZE - 18, height: SIZE - 18, alignItems: 'center', justifyContent: 'center', borderRadius: SIZE },
  artMissing: { borderWidth: 2, borderStyle: 'dashed', borderColor: '#8A5A06', backgroundColor: '#FFF4DC' },
  pieceText: { fontFamily: FontFamily.bodyBold, fontSize: 11, color: '#3E2B12' },
  label: { position: 'absolute', width: 180, minHeight: 124, padding: 10, borderRadius: 90, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FontFamily.heading, fontSize: 18, lineHeight: 22, textAlign: 'center', color: '#2A1C0A' },
  meta: { fontFamily: FontFamily.body, fontSize: 12, color: '#5A3F1F', marginTop: 4 },
  flag: { fontFamily: FontFamily.bodyBold, fontSize: 12, textAlign: 'center', color: '#2F6B3F', marginTop: 4 },
  flagMissing: { color: '#8A4A06' },
  strip: { alignSelf: 'center', flexDirection: 'row', height: 68, borderRadius: 34, backgroundColor: '#FFF8EC', marginTop: 8 },
  stop: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  dot: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#4B6B4F' },
  dotMissing: { backgroundColor: '#D99A2B' },
  dotOn: { transform: [{ scale: 1.5 }] },
  stopText: { fontFamily: FontFamily.body, fontSize: 11, color: '#6E7168' },
  stopTextOn: { fontFamily: FontFamily.bodyBold, color: '#2A1C0A' },
  hint: { textAlign: 'center', marginTop: 6, fontFamily: FontFamily.body, fontSize: 12, color: '#5A3F1F' },
});
