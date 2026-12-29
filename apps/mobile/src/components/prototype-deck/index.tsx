// PROTOTYPE (wayfinder ticket #26): four ways of moving through a batch on top
// of the F2c-header card, on the existing /deck route, switchable via
// ?variant=M0..M3 from the floating bottom bar. Throwaway.
// The question: how does the user move through and compare the five dishes?
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BackButton } from '@/components/back-button';
import { SwipeOnly, List, Scrub, ZoomOut } from './variant-m';

const VARIANTS = [
  { key: 'M0', name: 'Swipe only', View: SwipeOnly },
  { key: 'M1', name: 'List', View: List },
  { key: 'M2', name: 'Scrub', View: Scrub },
  { key: 'M3', name: 'Zoom out', View: ZoomOut },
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
