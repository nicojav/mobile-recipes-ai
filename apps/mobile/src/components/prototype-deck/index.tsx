// PROTOTYPE (wayfinder ticket #27): what the wait looks like, on the card and
// pager picked in #25 and #26. Four variants on the existing /deck route,
// switchable via ?variant=L1..L4 from the floating bottom bar. The clock is
// faked (no network, no quota): 2 dishes, then 3 more. Throwaway.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BackButton } from '@/components/back-button';
import { Deck, GridShape } from './variant-m';
import { FaceDown, KitchenSize, Pantry, Shape, Shout, SIZES } from './variant-l';

const VARIANTS = [
  { key: 'L1', name: 'Your kitchen', Waiting: Pantry },
  { key: 'L2', name: 'Takes shape', Waiting: Shape },
  { key: 'L3', name: 'Big words', Waiting: Shout },
  { key: 'L4', name: 'Deal five', Waiting: FaceDown },
] as const;

// When the first 2 and then all 5 dishes "arrive". Normal is what was measured
// on a phone; slow stands in for a rate-limit retry.
const NORMAL = [3500, 8300];
const SLOW = [18000, 26000];

export default function PrototypeDeck() {
  const { variant } = useLocalSearchParams<{ variant?: string }>();
  const insets = useSafeAreaInsets();
  const index = Math.max(0, VARIANTS.findIndex((v) => v.key === variant));
  const current = VARIANTS[index];
  const [slow, setSlow] = useState(false);
  const [run, setRun] = useState(0);
  const [size, setSize] = useState(0); // index into SIZES, only L3 reacts
  const [grid, setGrid] = useState<'mixed' | 'card'>('mixed');

  const step = (delta: number) => {
    Haptics.selectionAsync();
    router.setParams({ variant: VARIANTS[(index + delta + VARIANTS.length) % VARIANTS.length].key });
  };

  return (
    <View style={styles.fill}>
      <View style={[styles.fill, { paddingTop: insets.top }]}>
        <KitchenSize.Provider value={SIZES[size]}>
          <GridShape.Provider value={grid}>
            <Batch key={`${current.key}-${slow}-${run}-${size}`} variant={current} slow={slow} />
          </GridShape.Provider>
        </KitchenSize.Provider>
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
        <Pressable accessibilityRole="button" accessibilityLabel="Replay the wait" hitSlop={8} onPress={() => setRun((r) => r + 1)}>
          <Text style={styles.label2}>↻</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Toggle slow mode" hitSlop={8} onPress={() => setSlow((v) => !v)}>
          <Text style={[styles.label2, !slow && styles.off]}>slow</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Change grid layout" hitSlop={8} onPress={() => setGrid((g) => (g === 'mixed' ? 'card' : 'mixed'))}>
          <Text style={styles.label2}>▦{grid === 'mixed' ? 'A' : 'B'}</Text>
        </Pressable>
        {current.key === 'L3' && (
          <Pressable accessibilityRole="button" accessibilityLabel="Change kitchen size" hitSlop={8} onPress={() => setSize((i) => (i + 1) % SIZES.length)}>
            <Text style={styles.label2}>{SIZES[size]}▾</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

// One simulated request. Remounted (via key) to start over.
function Batch({ variant, slow }: { variant: (typeof VARIANTS)[number]; slow: boolean }) {
  const [ready, setReady] = useState(0);
  const deal = variant.key === 'L4';
  const { Waiting } = variant;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const [first, rest] = slow ? SLOW : NORMAL;
    const timers = [
      setTimeout(() => {
        setReady(2);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }, first),
      setTimeout(() => setReady(5), rest),
    ];
    return () => timers.forEach(clearTimeout);
  }, [slow]);

  return (
    <View style={styles.fill}>
      {(deal || ready > 0) && <Deck ready={ready} slow={slow} Waiting={Waiting} deal={deal} />}
      {!deal && ready === 0 && (
        <Animated.View exiting={FadeOut.duration(350)} style={[styles.first, { bottom: insets.bottom }]}>
          <Waiting slow={slow} />
        </Animated.View>
      )}
      {deal && ready === 0 && <Text style={styles.dealing}>{slow ? 'Busy stove right now. A few more seconds…' : 'Dealing five dishes…'}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  // Same frame as a card in the pager, so the wait turns into the card.
  first: { position: 'absolute', left: 24, right: 24, top: 56, borderRadius: 24, overflow: 'hidden', backgroundColor: '#1B1B1B' },
  dealing: { position: 'absolute', top: 18, alignSelf: 'center', color: '#E8E8E8', fontSize: 15, fontFamily: FontFamily.bodySemiBold },
  back: { position: 'absolute', left: 12 },
  bar: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FF2D95',
    elevation: 8,
  },
  arrow: { color: '#fff', fontSize: 26, lineHeight: 28, fontFamily: FontFamily.bodyBold },
  label: { color: '#fff', fontSize: 14, fontFamily: FontFamily.bodyBold, minWidth: 96, textAlign: 'center' },
  label2: { color: '#fff', fontSize: 16, fontFamily: FontFamily.bodyBold },
  off: { opacity: 0.5 },
});
