// PROTOTYPE F2c-header — what sits on the photo of the card picked in #25.
// The movement lives in variant-m.
import { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import type { ProtoDish } from './data';

// How the card opens its recipe (#28).
export const Cook = createContext<(dish: ProtoDish) => void>(() => {});

export function Info({ dish, bottom }: { dish: ProtoDish; bottom: number }) {
  const cook = useContext(Cook);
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
        <Pressable accessibilityRole="button" style={styles.cook} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            cook(dish);
          }}>
          <Text style={styles.cookText}>Cook this</Text>
        </Pressable>
      </View>
    </>
  );
}

export const styles = StyleSheet.create({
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
