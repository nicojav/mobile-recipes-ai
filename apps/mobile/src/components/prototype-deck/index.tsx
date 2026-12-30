// PROTOTYPE (wayfinder ticket #26): zoom out (M3) was picked. Comparing six
// feels for moving between dishes, on the existing /deck route, switchable via
// ?variant=T1..T6 from the floating bottom bar. Throwaway.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BackButton } from '@/components/back-button';
import { Glide, Depth, Parallax, Toss, Cube, Melt } from './variant-m';

const VARIANTS = [
  { key: 'T1', name: 'Glide', View: Glide },
  { key: 'T2', name: 'Stacked depth', View: Depth },
  { key: 'T3', name: 'Soft parallax', View: Parallax },
  { key: 'T4', name: 'Card toss', View: Toss },
  { key: 'T5', name: 'Cube', View: Cube },
  { key: 'T6', name: 'Melt', View: Melt },
] as const;

export default function PrototypeDeck() {
  const { variant } = useLocalSearchParams<{ variant?: string }>();
  const insets = useSafeAreaInsets();
  const index = Math.max(0, VARIANTS.findIndex((v) => v.key === variant));
  const current = VARIANTS[index];

  const step = (delta: number) => {
    Haptics.selectionAsync();
    router.setParams({ variant: VARIANTS[(index + delta + VARIANTS.length) % VARIANTS.length].key });
  };

  return (
    <View style={styles.fill}>
      <View style={[styles.fill, { paddingTop: insets.top }]}>
        <current.View key={current.key} />
      </View>
      <View style={[styles.back, { top: insets.top + 8 }]}>
        <BackButton accessibilityLabel="Back" />
      </View>
      <View style={[styles.bar, { bottom: insets.bottom + 8 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous variant" hitSlop={8} onPress={() => step(-1)}>
          <Text style={styles.arrow}>‹</Text>
        </Pressable>
        <Text style={styles.label}>
          {current.key} · {current.name}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next variant" hitSlop={8} onPress={() => step(1)}>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  back: { position: 'absolute', left: 12 },
  bar: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FF2D95',
    elevation: 8,
  },
  arrow: { color: '#fff', fontSize: 26, lineHeight: 28, fontFamily: FontFamily.bodyBold },
  label: { color: '#fff', fontSize: 14, fontFamily: FontFamily.bodyBold, minWidth: 130, textAlign: 'center' },
});
