// PROTOTYPE C — "La comanda": a kitchen ticket that prints line by line with
// haptic ticks. No photos. Drag a ticket sideways to tear it off and cook it.
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeInUp, ZoomIn, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import { Fonts } from '@/constants/theme';
import { DISHES, type ProtoDish } from './data';

const MONO = Fonts?.mono ?? 'monospace';

// Flat list of printable lines so one counter drives the whole roll.
const LINES_PER = DISHES.map((d) => 2 + d.have.length + d.missing.length);
const TOTAL = LINES_PER.reduce((a, b) => a + b, 0);

export function VariantC() {
  const [printed, setPrinted] = useState(0);
  const [chosen, setChosen] = useState<ProtoDish | null>(null);

  useEffect(() => {
    if (printed >= TOTAL) return;
    const id = setTimeout(() => {
      Haptics.selectionAsync();
      setPrinted((p) => p + 1);
    }, 75);
    return () => clearTimeout(id);
  }, [printed]);

  const reprint = useCallback(() => {
    setChosen(null);
    setPrinted(0);
  }, []);

  return (
    <View style={styles.counter}>
      <View style={styles.slot} />
      <ScrollView contentContainerStyle={styles.roll}>
        {DISHES.map((dish, i) => {
          const start = LINES_PER.slice(0, i).reduce((a, b) => a + b, 0);
          const lines = Math.min(LINES_PER[i], Math.max(0, printed - start));
          if (lines === 0) return null;
          return <Ticket key={dish.id} dish={dish} number={i + 1} lines={lines} onTear={setChosen} />;
        })}
        {printed >= TOTAL && (
          <Pressable accessibilityRole="button" onPress={reprint} style={styles.reprint}>
            <Text style={styles.reprintText}>[ IMPRIMIR DE NUEVO ]</Text>
          </Pressable>
        )}
      </ScrollView>
      {chosen && (
        <Animated.View entering={FadeInUp.springify()} style={styles.order}>
          <Animated.View entering={ZoomIn.delay(200)} style={styles.stampWrap}>
            <View style={styles.stamp}>
              <Text style={styles.stampText}>¡MARCHA!</Text>
            </View>
          </Animated.View>
          <Text style={styles.big}>{chosen.title.toUpperCase()}</Text>
          <Text style={styles.line}>{chosen.minutes} min · {chosen.effort}</Text>
          <Text style={[styles.line, styles.gap]}>{chosen.description}</Text>
          <Pressable accessibilityRole="button" onPress={() => setChosen(null)} style={styles.reprint}>
            <Text style={styles.reprintText}>[ VOLVER AL ROLLO ]</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

function Ticket({ dish, number, lines, onTear }: { dish: ProtoDish; number: number; lines: number; onTear: (d: ProtoDish) => void }) {
  const { width } = useWindowDimensions();
  const x = useSharedValue(0);
  const tear = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onTear(dish);
    x.value = withTiming(0, { duration: 1 });
  };
  const pan = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-15, 15])
    .onUpdate((e) => {
      x.value = e.translationX;
    })
    .onEnd(() => {
      if (Math.abs(x.value) > 120) runOnJS(tear)();
      else x.value = withSpring(0);
    });
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { rotate: `${x.value / 40}deg` }] }));
  const rows = [
    ...dish.have.map((name) => ({ name, have: true })),
    ...dish.missing.map((name) => ({ name, have: false })),
  ];
  const paper = width - 48;
  const teeth = Array.from({ length: Math.ceil(paper / 12) }, (_, i) => `L${i * 12 + 6} 8 L${i * 12 + 12} 0`).join(' ');

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={style}>
        <View style={styles.ticket}>
          <View style={styles.head}>
            <Text style={styles.title}>{number}. {dish.title.toUpperCase()}</Text>
            <Text style={[styles.title, styles.minutes]} numberOfLines={1}>{`${dish.minutes} min`}</Text>
          </View>
          {lines >= 2 && <Text style={styles.dim}>{'-'.repeat(32)}</Text>}
          {rows.slice(0, Math.max(0, lines - 2)).map((row) => (
            <View key={row.name} style={styles.row}>
              <Text style={styles.line}>{row.name}</Text>
              <Text style={styles.dots} numberOfLines={1} ellipsizeMode="clip">{' .'.repeat(40)}</Text>
              <View style={!row.have && styles.circle}>
                <Text style={[styles.line, !row.have && styles.nola]}>{row.have ? 'LATE' : 'NOLA'}</Text>
              </View>
            </View>
          ))}
        </View>
        <Svg width={paper} height={8}>
          <Path d={`M0 0 ${teeth} Z`} fill="#FBF9F1" />
        </Svg>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  counter: { flex: 1, backgroundColor: '#3A3D40' },
  slot: { marginTop: 56, marginHorizontal: 12, height: 14, borderRadius: 7, backgroundColor: '#111', borderTopWidth: 3, borderColor: '#8D9296' },
  roll: { paddingHorizontal: 24, paddingBottom: 140, marginTop: -4 },
  ticket: { backgroundColor: '#FBF9F1', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 10, minHeight: 50 },
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  title: { fontFamily: MONO, fontWeight: '700', fontSize: 16, color: '#1B1B19', flexShrink: 1 },
  minutes: { flexShrink: 0, minWidth: 68, textAlign: 'right' },
  dim: { fontFamily: MONO, fontSize: 12, color: '#9A978C' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 2 },
  line: { fontFamily: MONO, fontSize: 14, color: '#2B2B28' },
  dots: { flex: 1, fontFamily: MONO, fontSize: 14, color: '#C4C0B3' },
  circle: { borderWidth: 2.5, borderColor: '#E08A00', borderRadius: 40, paddingHorizontal: 6, marginRight: -8, transform: [{ rotate: '-7deg' }] },
  nola: { fontWeight: '700', color: '#A2461F' },
  reprint: { alignSelf: 'center', padding: 16 },
  reprintText: { fontFamily: MONO, fontWeight: '700', color: '#E9E6DB' },
  order: { position: 'absolute', left: 24, right: 24, top: 130, padding: 24, backgroundColor: '#FBF9F1', elevation: 12, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 20 },
  stampWrap: { alignSelf: 'flex-end' },
  stamp: { borderWidth: 3, borderColor: '#B3261E', paddingHorizontal: 10, transform: [{ rotate: '-10deg' }] },
  stampText: { fontFamily: MONO, fontWeight: '700', fontSize: 20, color: '#B3261E' },
  big: { fontFamily: MONO, fontWeight: '700', fontSize: 24, color: '#1B1B19', marginVertical: 12 },
  gap: { marginTop: 12 },
});
