// PROTOTYPE H — "This or that": two dishes split the screen, the one you tap
// stays and faces the next. Four taps and dinner is decided.
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInRight, ZoomIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BAR_SPACE, DISHES, missingLabel, type ProtoDish } from './data';

export function VariantH() {
  // Indexes into DISHES for the two halves; `next` is the following challenger.
  const [pair, setPair] = useState<[number, number]>([0, 1]);
  const [next, setNext] = useState(2);
  const [winner, setWinner] = useState<number | null>(null);

  const pick = (side: 0 | 1) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (next >= DISHES.length) {
      setWinner(pair[side]);
      return;
    }
    setPair(side === 0 ? [pair[0], next] : [next, pair[1]]);
    setNext(next + 1);
  };
  const reset = () => {
    setPair([0, 1]);
    setNext(2);
    setWinner(null);
  };

  if (winner !== null) {
    const dish = DISHES[winner];
    return (
      <Animated.View entering={ZoomIn.duration(300)} style={styles.fill}>
        <Half dish={dish} />
        <View style={styles.crown}>
          <Text style={styles.tonight}>TONIGHT</Text>
          <Pressable accessibilityRole="button" style={styles.again} onPress={reset}>
            <Text style={styles.againText}>Start over</Text>
          </Pressable>
        </View>
      </Animated.View>
    );
  }

  return (
    <View style={styles.fill}>
      {pair.map((i, side) => (
        <Animated.View key={`${side}-${i}`} entering={next > 2 ? SlideInRight.duration(280) : FadeIn} style={styles.fill}>
          <Pressable accessibilityRole="button" accessibilityLabel={DISHES[i].title} style={styles.fill} onPress={() => pick(side as 0 | 1)}>
            <Half dish={DISHES[i]} />
          </Pressable>
        </Animated.View>
      ))}
      <View pointerEvents="none" style={styles.middle}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>or</Text>
          <Text style={styles.round}>{next - 1} of 4</Text>
        </View>
      </View>
      <View style={{ height: BAR_SPACE - 20 }} />
    </View>
  );
}

function Half({ dish }: { dish: ProtoDish }) {
  return (
    <View style={styles.half}>
      <Image source={dish.photo} style={styles.photo} resizeMode="cover" />
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.shade} />
      <View style={styles.info}>
        <Text style={styles.title}>{dish.title}</Text>
        <Text style={[styles.meta, dish.missing.length > 0 && styles.missing]}>
          {dish.minutes} min · {missingLabel(dish)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#111' },
  half: { flex: 1, overflow: 'hidden', borderBottomWidth: 3, borderColor: '#111' },
  photo: { position: 'absolute', width: '100%', height: '100%' },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%' },
  info: { position: 'absolute', left: 20, right: 20, bottom: 18 },
  title: { fontFamily: FontFamily.heading, fontSize: 24, lineHeight: 30, color: '#fff' },
  meta: { fontFamily: FontFamily.bodySemiBold, fontSize: 13, color: '#B9E4C3', marginTop: 2 },
  missing: { color: '#FFB454' },
  middle: { position: 'absolute', top: 0, left: 0, right: 0, bottom: BAR_SPACE - 20, alignItems: 'flex-end', justifyContent: 'center', paddingRight: 16 },
  badge: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: FontFamily.heading, fontSize: 20, color: '#111' },
  round: { fontFamily: FontFamily.body, fontSize: 10, color: '#666' },
  crown: { alignItems: 'center', paddingTop: 16, paddingBottom: BAR_SPACE, gap: 8 },
  tonight: { fontFamily: FontFamily.heading, fontSize: 30, letterSpacing: 6, color: '#FFD84D' },
  again: { padding: 8 },
  againText: { fontFamily: FontFamily.bodyBold, color: '#fff', textDecorationLine: 'underline' },
});
