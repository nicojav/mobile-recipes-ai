// PROTOTYPE A — "La puerta de la heladera": your ingredients are fridge magnets
// that fly onto the selected dish; missing ones are dashed holes.
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { DISHES, KITCHEN } from './data';

const COLORS = ['#D7483B', '#F2B632', '#2F7F6F', '#3C5BA9', '#F4F1E8'];
const SORTED = [...DISHES].sort((a, b) => a.missing.length - b.missing.length);
const H = 34;
const widthOf = (name: string) => name.length * 9 + 24;

// Simple wrapping row layout: returns the top-left of each item, centred.
function flow(names: string[], maxWidth: number, top: number) {
  const rows: { names: string[]; width: number }[] = [{ names: [], width: 0 }];
  for (const name of names) {
    const w = widthOf(name) + 8;
    let row = rows[rows.length - 1];
    if (row.width + w > maxWidth && row.names.length) {
      row = { names: [], width: 0 };
      rows.push(row);
    }
    row.names.push(name);
    row.width += w;
  }
  const out: Record<string, { x: number; y: number }> = {};
  rows.forEach((row, r) => {
    let x = (maxWidth - row.width) / 2 + 4;
    for (const name of row.names) {
      out[name] = { x, y: top + r * (H + 10) };
      x += widthOf(name) + 8;
    }
  });
  return out;
}

export function VariantA() {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const dish = SORTED[index];

  const go = (next: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIndex((next + SORTED.length) % SORTED.length);
  };
  const swipe = Gesture.Pan()
    .activeOffsetX([-30, 30])
    .onEnd((e) => {
      runOnJS(go)(index + (e.translationX < 0 ? 1 : -1));
    });

  const home = flow(KITCHEN, width - 24, 8);
  // The note starts under the last row of magnets, however many rows wrap.
  const noteTop = Math.max(...Object.values(home).map((p) => p.y)) + H + 18;
  const onDish = flow([...dish.have, ...dish.missing], width - 72, noteTop + 226);

  return (
    <LinearGradient colors={['#EDF1F0', '#C9D2D2']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
      <View style={styles.spacer} />
      <GestureDetector gesture={swipe}>
        <View style={styles.door}>
          <View style={[styles.note, { top: noteTop }]}>
            <View style={styles.pin} />
            <Image source={dish.photo} style={styles.photo} />
            <Text style={styles.title} numberOfLines={2}>{dish.title}</Text>
            <Text style={styles.meta}>{dish.minutes} min · {dish.effort}</Text>
          </View>
          {KITCHEN.map((name, i) => {
            const used = dish.have.includes(name);
            const pos = used ? { x: onDish[name].x + 24, y: onDish[name].y } : home[name];
            return <Magnet key={name} name={name} index={i} x={pos.x + 12} y={pos.y} used={used} />;
          })}
          {dish.missing.map((name) => (
            <View
              key={name}
              style={[styles.magnet, styles.hole, { width: widthOf(name), left: onDish[name].x + 36, top: onDish[name].y }]}
            >
              <Text style={[styles.magnetText, styles.holeText]}>{name}</Text>
            </View>
          ))}
        </View>
      </GestureDetector>
      <View style={styles.tabs}>
        {SORTED.map((d, i) => (
          <Pressable key={d.id} accessibilityRole="button" accessibilityLabel={d.title} onPress={() => go(i)} style={[styles.tab, i === index && styles.tabOn, { transform: [{ rotate: `${(i % 2 ? 1 : -1) * 2}deg` }] }]}>
            <Text style={styles.tabTitle} numberOfLines={3}>{d.title}</Text>
            <Text style={[styles.tabFlag, d.missing.length > 0 && styles.tabFlagMissing]}>
              {d.missing.length ? `falta ${d.missing.length}` : 'todo ✓'}
            </Text>
          </Pressable>
        ))}
      </View>
    </LinearGradient>
  );
}

function Magnet({ name, index, x, y, used }: { name: string; index: number; x: number; y: number; used: boolean }) {
  const color = COLORS[index % COLORS.length];
  const tilt = ((index * 7) % 9) - 4;
  const style = useAnimatedStyle(() => ({
    left: withSpring(x, { damping: 16, stiffness: 140 }),
    top: withSpring(y, { damping: 16, stiffness: 140 }),
    opacity: withSpring(used ? 1 : 0.45),
    transform: [{ rotate: `${used ? tilt / 3 : tilt}deg` }, { scale: withSpring(used ? 1 : 0.9) }],
  }));
  return (
    <Animated.View style={[styles.magnet, { width: widthOf(name), backgroundColor: color }, style]}>
      <Text style={[styles.magnetText, (color === '#F4F1E8' || color === '#F2B632') && styles.dark]}>{name}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  spacer: { height: 56 },
  door: { flex: 1 },
  note: {
    position: 'absolute',
    left: 24,
    right: 24,
    height: 320,
    padding: 14,
    backgroundColor: '#FFFDF4',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    transform: [{ rotate: '-0.8deg' }],
  },
  pin: { position: 'absolute', top: -12, alignSelf: 'center', width: 26, height: 26, borderRadius: 13, backgroundColor: '#D7483B', borderWidth: 4, borderColor: '#A8352B' },
  photo: { width: '100%', height: 100, marginTop: 6 },
  title: { fontFamily: FontFamily.heading, fontSize: 19, lineHeight: 24, color: '#1F2421', marginTop: 8 },
  meta: { fontFamily: FontFamily.body, fontSize: 13, color: '#6E7168' },
  magnet: { position: 'absolute', height: H, borderRadius: 5, alignItems: 'center', justifyContent: 'center', elevation: 7 },
  magnetText: { fontFamily: FontFamily.bodyBold, fontSize: 14, color: '#fff' },
  dark: { color: '#24251F' },
  hole: { borderWidth: 2, borderStyle: 'dashed', borderColor: '#B7791F', elevation: 0, zIndex: 2 },
  holeText: { color: '#8A5A06' },
  tabs: { flexDirection: 'row', gap: 6, paddingHorizontal: 10, marginBottom: 72 },
  tab: { flex: 1, height: 92, padding: 6, backgroundColor: '#FFF3B0', justifyContent: 'space-between' },
  tabOn: { backgroundColor: '#FFD84D', elevation: 6 },
  tabTitle: { fontFamily: FontFamily.bodySemiBold, fontSize: 11, lineHeight: 13, color: '#24251F' },
  tabFlag: { fontFamily: FontFamily.bodyBold, fontSize: 11, color: '#2F6B4F' },
  tabFlagMissing: { color: '#8A5A06' },
});
