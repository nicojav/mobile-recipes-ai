// PROTOTYPE B — "El álbum": dishes are figuritas. Tear the pack, stickers slap
// into slots, the complete ones are foil. Tap one to lift it, tap to flip.
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  FadeIn,
  ZoomIn,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { DISHES, type ProtoDish } from './data';

const tick = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

export function VariantB() {
  const [opened, setOpened] = useState(false);
  const [lifted, setLifted] = useState<number | null>(null);
  const { width } = useWindowDimensions();
  const slot = (width - 52) / 2;

  const open = () => {
    tick();
    setOpened(true);
  };

  return (
    <View style={styles.page}>
      <Text style={styles.heading}>EL ÁLBUM DE HOY</Text>
      <Text style={styles.sub}>Las brillantes son las que tenés completas</Text>
      <View style={styles.grid}>
        {DISHES.map((dish, i) => (
          <View key={dish.id} style={[styles.slot, { width: i === 4 ? slot * 2 + 12 : slot, height: i === 4 ? 150 : 178 }]}>
            <Text style={styles.slotNumber}>{i + 12}</Text>
            {opened && (
              <Animated.View entering={ZoomIn.delay(i * 260).springify().damping(13)} style={StyleSheet.absoluteFill}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={dish.title}
                  style={{ flex: 1, transform: [{ rotate: `${(i % 2 ? 1 : -1) * 1.5}deg` }] }}
                  onPress={() => {
                    tick();
                    setLifted(i);
                  }}
                >
                  <Sticker dish={dish} number={i + 12} />
                </Pressable>
              </Animated.View>
            )}
          </View>
        ))}
      </View>
      {!opened && <Pack onOpen={open} />}
      {opened && (
        <Pressable accessibilityRole="button" onPress={() => setOpened(false)} style={styles.again}>
          <Text style={styles.againText}>Otro sobre</Text>
        </Pressable>
      )}
      {lifted !== null && <Lifted dish={DISHES[lifted]} number={lifted + 12} onClose={() => setLifted(null)} />}
    </View>
  );
}

function Pack({ onOpen }: { onOpen: () => void }) {
  const tear = useSharedValue(0);
  const pan = Gesture.Pan()
    .onUpdate((e) => {
      tear.value = Math.min(1, Math.abs(e.translationX) / 180);
    })
    .onEnd(() => {
      if (tear.value > 0.7) runOnJS(onOpen)();
      else tear.value = withSpring(0);
    });
  const top = useAnimatedStyle(() => ({
    transform: [{ translateX: tear.value * 90 }, { translateY: -tear.value * 40 }, { rotate: `${tear.value * 16}deg` }],
  }));
  return (
    <Animated.View entering={FadeIn} style={styles.packWrap}>
      <GestureDetector gesture={pan}>
        <View style={styles.pack}>
          <Animated.View style={[styles.packTop, top]}>
            <Text style={styles.tearHint}>✂ deslizá para abrir →</Text>
          </Animated.View>
          <LinearGradient colors={['#1F4FB2', '#3FA0E0', '#1F4FB2']} style={styles.packBody}>
            <Text style={styles.packTitle}>POTLUCKY</Text>
            <Text style={styles.packSub}>5 figuritas</Text>
          </LinearGradient>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

function Foil() {
  const x = useSharedValue(-1);
  useEffect(() => {
    x.value = withRepeat(withDelay(900, withTiming(1.6, { duration: 1100, easing: Easing.inOut(Easing.quad) })), -1, false);
  }, [x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * 260 }, { rotate: '20deg' }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.glint, style]}>
      <LinearGradient colors={['transparent', 'rgba(255,255,255,0.75)', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
    </Animated.View>
  );
}

function Sticker({ dish, number }: { dish: ProtoDish; number: number }) {
  const complete = dish.missing.length === 0;
  return (
    <LinearGradient
      colors={complete ? ['#F7E27A', '#FFF8D6', '#C9A227', '#FFF0A8'] : ['#FFFFFF', '#FFFFFF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.sticker}
    >
      <Image source={dish.photo} style={styles.stickerPhoto} />
      <Text style={styles.stickerTitle} numberOfLines={2}>{number}. {dish.title}</Text>
      <View style={[styles.stamp, complete ? styles.late : styles.nola]}>
        <Text style={[styles.stampText, { color: complete ? '#1F6B3F' : '#A2461F' }]}>
          {complete ? '¡LATE!' : `NOLA ${dish.missing.length}`}
        </Text>
      </View>
      {complete && <Foil />}
    </LinearGradient>
  );
}

function Lifted({ dish, number, onClose }: { dish: ProtoDish; number: number; onClose: () => void }) {
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const flip = useSharedValue(0);
  const [back, setBack] = useState(false);
  const pan = Gesture.Pan()
    .onUpdate((e) => {
      ry.value = Math.max(-25, Math.min(25, e.translationX / 5));
      rx.value = Math.max(-25, Math.min(25, -e.translationY / 5));
    })
    .onEnd(() => {
      rx.value = withSpring(0);
      ry.value = withSpring(0);
    });
  const doFlip = () => {
    tick();
    flip.value = withTiming(back ? 0 : 180, { duration: 450 });
    setBack(!back);
  };
  const tap = Gesture.Tap().onEnd(() => {
    runOnJS(doFlip)();
  });
  const front = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateX: `${rx.value}deg` }, { rotateY: `${ry.value + flip.value}deg` }],
    opacity: flip.value < 90 ? 1 : 0,
  }));
  const reverse = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateX: `${rx.value}deg` }, { rotateY: `${ry.value + flip.value - 180}deg` }],
    opacity: flip.value < 90 ? 0 : 1,
  }));
  return (
    <Animated.View entering={FadeIn.duration(150)} style={styles.scrim}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" style={StyleSheet.absoluteFill} onPress={onClose} />
      <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
        <View style={styles.big}>
          <Animated.View style={[StyleSheet.absoluteFill, front]}>
            <Sticker dish={dish} number={number} />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, styles.backFace, reverse]}>
            <Text style={styles.backTitle}>{dish.title}</Text>
            <Text style={styles.backMeta}>{dish.minutes} min · {dish.effort}</Text>
            <View style={styles.cells}>
              {dish.have.map((n) => (
                <View key={n} style={[styles.cell, styles.cellHave]}><Text style={styles.cellText}>{n}</Text></View>
              ))}
              {dish.missing.map((n) => (
                <View key={n} style={[styles.cell, styles.cellMissing]}><Text style={[styles.cellText, { color: '#8A5A06' }]}>{n}</Text></View>
              ))}
            </View>
            <Text style={styles.backMeta}>{dish.description}</Text>
          </Animated.View>
        </View>
      </GestureDetector>
      <Text style={styles.hint}>arrastrá para inclinar · tocá para dar vuelta</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#1D6B4A', paddingHorizontal: 20 },
  heading: { marginTop: 14, textAlign: 'center', fontFamily: FontFamily.heading, fontSize: 20, color: '#FFF3C4' },
  sub: { textAlign: 'center', fontFamily: FontFamily.body, fontSize: 12, color: '#BFE0CF', marginTop: 4, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  slot: { borderRadius: 8, borderWidth: 2, borderStyle: 'dashed', borderColor: '#7FB79B', alignItems: 'center', justifyContent: 'center' },
  slotNumber: { fontFamily: FontFamily.heading, fontSize: 34, color: '#7FB79B' },
  sticker: { flex: 1, borderRadius: 8, padding: 6, overflow: 'hidden' },
  stickerPhoto: { flex: 1, width: '100%', borderRadius: 4 },
  stickerTitle: { fontFamily: FontFamily.bodyBold, fontSize: 12, lineHeight: 15, color: '#1F2421', paddingTop: 4 },
  stamp: { position: 'absolute', top: 10, right: 8, borderWidth: 2, borderRadius: 4, paddingHorizontal: 6, backgroundColor: '#FFFFFFE6', transform: [{ rotate: '9deg' }] },
  late: { borderColor: '#1F6B3F' },
  nola: { borderColor: '#A2461F' },
  stampText: { fontFamily: FontFamily.heading, fontSize: 12 },
  glint: { position: 'absolute', top: -60, bottom: -60, left: -40, width: 60 },
  packWrap: { position: 'absolute', left: 0, right: 0, top: 130, alignItems: 'center' },
  pack: { width: 220, height: 320 },
  packTop: { height: 50, backgroundColor: '#E8B923', borderTopLeftRadius: 12, borderTopRightRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tearHint: { fontFamily: FontFamily.bodyBold, color: '#3A2D00', fontSize: 13 },
  packBody: { flex: 1, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, alignItems: 'center', justifyContent: 'center', elevation: 8 },
  packTitle: { fontFamily: FontFamily.heading, fontSize: 30, color: '#FFF3C4' },
  packSub: { fontFamily: FontFamily.bodyBold, color: '#fff', marginTop: 6 },
  again: { position: 'absolute', alignSelf: 'center', bottom: 82, paddingHorizontal: 16, paddingVertical: 6 },
  againText: { fontFamily: FontFamily.bodyBold, color: '#FFF3C4', textDecorationLine: 'underline' },
  scrim: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(5,30,20,0.85)', alignItems: 'center', justifyContent: 'center' },
  big: { width: 280, height: 390 },
  backFace: { backgroundColor: '#FFFDF4', borderRadius: 8, padding: 16 },
  backTitle: { fontFamily: FontFamily.heading, fontSize: 20, color: '#1F2421' },
  backMeta: { fontFamily: FontFamily.body, fontSize: 13, color: '#6E7168', marginVertical: 8 },
  cells: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { width: 76, height: 58, borderRadius: 6, alignItems: 'center', justifyContent: 'center', padding: 4 },
  cellHave: { backgroundColor: '#DCEBDD' },
  cellMissing: { borderWidth: 2, borderStyle: 'dashed', borderColor: '#B7791F' },
  cellText: { fontFamily: FontFamily.bodyBold, fontSize: 12, textAlign: 'center', color: '#1F4A30' },
  hint: { marginTop: 18, fontFamily: FontFamily.body, fontSize: 12, color: '#BFE0CF' },
});
