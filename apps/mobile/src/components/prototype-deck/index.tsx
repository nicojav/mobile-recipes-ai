// PROTOTYPE (wayfinder ticket #28): from a suggestion into its recipe, on the
// card and pager picked in #25 and #26. Four variants on the existing /deck
// route, switchable via ?variant=D1..D4 from the floating bottom bar. Sample
// dishes, no network, no quota. Throwaway.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Gesture } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BackButton } from '@/components/back-button';
import { DISHES, type ProtoDish } from './data';
import { CookMode, Flip, Grow, Sheet, useRecipeView, type Frame } from './variant-d';
import { Cook } from './variant-f';
import { Shout } from './variant-l';
import { Deck, TOP } from './variant-m';

const VARIANTS = [
  { key: 'D1', name: 'Grow', Recipe: Grow },
  { key: 'D2', name: 'Pull up', Recipe: Sheet },
  { key: 'D3', name: 'Flip', Recipe: Flip },
  { key: 'D4', name: 'Cook mode', Recipe: CookMode },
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
      <Screen key={current.key} variant={current} />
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

// One variant's deck and recipe. Remounted (via key) on a switch.
function Screen({ variant }: { variant: (typeof VARIANTS)[number] }) {
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [dish, setDish] = useState<ProtoDish | null>(null);
  const [at, setAt] = useState(0); // the dish in front
  const { t, open, close } = useRecipeView(() => setDish(null));
  const { Recipe } = variant;

  const frame: Frame = {
    ...size,
    topInset: insets.top,
    cardTop: insets.top + TOP,
    cardHeight: size.height - insets.top - TOP - insets.bottom,
  };

  const cook = (d: ProtoDish) => {
    setDish(d);
    open();
  };

  // D2 only: the sheet also comes up under the finger.
  const startY = useSharedValue(0);
  const show = () => setDish(DISHES[at] ?? null);
  const hide = () => setDish(null);
  const rise = Gesture.Pan()
    .activeOffsetY(-15)
    .failOffsetX([-15, 15])
    .onStart((e) => {
      startY.value = e.translationY;
      runOnJS(show)();
    })
    .onUpdate((e) => {
      t.value = Math.max(0, Math.min(1, (startY.value - e.translationY) / (size.height * 0.65)));
    })
    .onEnd((e) => {
      if (t.value > 0.25 || e.velocityY < -700) {
        t.value = withSpring(1, { damping: 24, stiffness: 190, overshootClamping: true });
      } else {
        t.value = withSpring(0, { overshootClamping: true }, (done) => {
          if (done) runOnJS(hide)();
        });
      }
    });

  return (
    <View style={styles.fill} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      <Cook.Provider value={cook}>
        <View style={[styles.fill, { paddingTop: insets.top }]}>
          <Deck ready={DISHES.length} slow={false} Waiting={Shout} rise={variant.key === 'D2' ? rise : undefined} onIndex={setAt} />
        </View>
        <View style={[styles.back, { top: insets.top + 8 }]}>
          <BackButton accessibilityLabel="Back" />
        </View>
        {dish && <Recipe dish={dish} frame={frame} t={t} close={close} />}
      </Cook.Provider>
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
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FF2D95',
    elevation: 20,
  },
  arrow: { color: '#fff', fontSize: 26, lineHeight: 28, fontFamily: FontFamily.bodyBold },
  label: { color: '#fff', fontSize: 14, fontFamily: FontFamily.bodyBold, minWidth: 104, textAlign: 'center' },
});
