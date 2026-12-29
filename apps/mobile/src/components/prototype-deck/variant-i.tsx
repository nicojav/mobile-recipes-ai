// PROTOTYPE I — "Start with…": your ingredients come first. Tap the ones you
// want to use up and the dishes reorder, best match biggest.
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BAR_SPACE, DISHES, type ProtoDish } from './data';

const INGREDIENTS = [...new Set(DISHES.flatMap((d) => d.have))];

export function VariantI() {
  const [picked, setPicked] = useState<string[]>([]);
  const uses = (d: ProtoDish) => d.have.filter((n) => picked.includes(n)).length;
  const ranked = [...DISHES].sort((a, b) => uses(b) - uses(a) || a.missing.length - b.missing.length);

  const toggle = (name: string) => {
    Haptics.selectionAsync();
    setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
  };

  return (
    <View style={styles.page}>
      <Text style={styles.heading}>What do you want to use?</Text>
      <View style={styles.chips}>
        {INGREDIENTS.map((name) => {
          const on = picked.includes(name);
          return (
            <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => toggle(name)} style={[styles.chip, on && styles.chipOn]}>
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
      <ScrollView contentContainerStyle={styles.grid}>
        {ranked.map((d, i) => (
          <Animated.View key={d.id} layout={LinearTransition.springify().damping(18)} style={[i === 0 ? styles.big : styles.small, picked.length > 0 && uses(d) === 0 && styles.faded]}>
            <Image source={d.photo} style={styles.photo} resizeMode="cover" />
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.shade} />
            <View style={styles.info}>
              <Text style={[styles.title, i === 0 && styles.titleBig]} numberOfLines={2}>{i === 0 ? d.title : d.short}</Text>
              <Text style={[styles.meta, d.missing.length > 0 && styles.missing]}>
                {d.minutes} min · {picked.length ? `uses ${uses(d)} of ${picked.length}` : d.missing.length ? `missing ${d.missing.length}` : 'have it all'}
              </Text>
            </View>
          </Animated.View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#101412' },
  heading: { marginTop: 64, marginHorizontal: 16, fontFamily: FontFamily.heading, fontSize: 24, color: '#fff' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: '#46524B' },
  chipOn: { backgroundColor: '#C8F169', borderColor: '#C8F169' },
  chipText: { fontFamily: FontFamily.bodySemiBold, fontSize: 13, color: '#DDE5E0' },
  chipTextOn: { color: '#17200A' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, paddingHorizontal: 16, paddingBottom: BAR_SPACE },
  big: { width: '100%', height: 220, borderRadius: 20, overflow: 'hidden' },
  small: { width: '48.5%', height: 140, borderRadius: 16, overflow: 'hidden' },
  faded: { opacity: 0.35 },
  photo: { position: 'absolute', width: '100%', height: '100%' },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '75%' },
  info: { position: 'absolute', left: 12, right: 12, bottom: 10 },
  title: { fontFamily: FontFamily.heading, fontSize: 14, color: '#fff' },
  titleBig: { fontSize: 22, lineHeight: 27 },
  meta: { fontFamily: FontFamily.bodySemiBold, fontSize: 12, color: '#B9E4C3' },
  missing: { color: '#FFB454' },
});
