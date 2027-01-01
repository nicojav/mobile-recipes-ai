// PROTOTYPE (wayfinder ticket #28) — four ways from a suggestion into its
// recipe, over the card and pager picked in #25 and #26. Throwaway: nothing is
// saved. Only transforms and opacity change per frame.
import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  SlideInRight,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { RECIPES, type ProtoDish } from './data';
import { Info, styles as card } from './variant-f';
import { BAR, SIDE } from './variant-m';

const SPRING = { damping: 24, stiffness: 190, mass: 0.9, overshootClamping: true };
const AMBER = '#FFB454';

export interface Frame {
  width: number; // the whole screen
  height: number;
  cardTop: number;
  cardHeight: number;
  topInset: number;
}

export interface ViewProps {
  dish: ProtoDish;
  frame: Frame;
  t: SharedValue<number>; // 0 = card, 1 = recipe
  close: () => void;
}

// Android's back button closes the recipe rather than leaving the deck.
function useHardwareBack(close: () => void) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [close]);
}

// Drag down to close, following the finger.
function useDragToClose(t: SharedValue<number>, close: () => void, distance: number) {
  return Gesture.Pan()
    .activeOffsetY(10)
    .onUpdate((e) => {
      t.value = Math.max(0, Math.min(1, 1 - e.translationY / distance));
    })
    .onEnd((e) => {
      if (t.value < 0.7 || e.velocityY > 700) runOnJS(close)();
      else t.value = withSpring(1, SPRING);
    });
}

export function useRecipeView(onClosed: () => void) {
  const t = useSharedValue(0);
  const open = () => {
    t.value = withSpring(1, SPRING);
  };
  const close = () => {
    Haptics.selectionAsync();
    t.value = withTiming(0, { duration: 280 }, (done) => {
      if (done) runOnJS(onClosed)();
    });
  };
  return { t, open, close };
}

// ---------- pieces of a recipe, shared by D1-D3 ----------

function Body({ dish }: { dish: ProtoDish }) {
  const recipe = RECIPES[dish.id];
  const [servings, setServings] = useState(1);
  const [saved, setSaved] = useState(false);
  const [cooked, setCooked] = useState(false);
  const change = (delta: number) => {
    Haptics.selectionAsync();
    setServings((n) => Math.max(1, Math.min(6, n + delta)));
  };
  return (
    <View style={styles.body}>
      <Text style={styles.description}>{dish.description}</Text>
      <View style={styles.row}>
        <Text style={styles.meta}>{dish.minutes} min · {dish.effort} · {recipe.calories} kcal each</Text>
      </View>
      <View style={styles.stepper}>
        <Round label="Fewer servings" text="−" onPress={() => change(-1)} />
        <Text style={styles.servings}>{servings} {servings === 1 ? 'person' : 'people'}</Text>
        <Round label="More servings" text="+" onPress={() => change(1)} />
      </View>
      <Text style={styles.heading}>Ingredients</Text>
      {recipe.ingredients.map((i) => (
        <View key={i.name} style={styles.ingredient}>
          <Text style={[styles.mark, !i.have && styles.amber]}>{i.have ? '✓' : '+'}</Text>
          <Text style={[styles.name, !i.have && styles.amber]}>{i.name}</Text>
          <Text style={styles.meta}>{+(i.amount * servings).toFixed(1)} {i.unit}</Text>
        </View>
      ))}
      <Text style={styles.heading}>Steps</Text>
      {recipe.steps.map((s, i) => (
        <View key={s} style={styles.step}>
          <Text style={styles.number}>{i + 1}</Text>
          <Text style={styles.stepText}>{s}</Text>
        </View>
      ))}
      <View style={styles.actions}>
        <Action label={saved ? 'Saved ✓' : 'Save'} onPress={() => setSaved(true)} />
        <Action primary label={cooked ? 'Nice one ✓' : 'I cooked it'} onPress={() => { setCooked(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }} />
      </View>
    </View>
  );
}

function Round({ label, text, onPress }: { label: string; text: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} style={styles.round} onPress={onPress}>
      <Text style={styles.roundText}>{text}</Text>
    </Pressable>
  );
}

function Action({ label, primary, onPress }: { label: string; primary?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" style={[styles.action, primary && styles.primary]} onPress={onPress}>
      <Text style={[styles.actionText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

function Scroll({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={styles.fill} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

// ---------- D1: the card grows into the recipe ----------

export function Grow({ dish, frame, t, close }: ViewProps) {
  useHardwareBack(close);
  const { width, height, cardTop, cardHeight } = frame;
  const cardWidth = width - SIDE * 2;
  const sx0 = cardWidth / width;
  const sy0 = cardHeight / height;
  const pan = useDragToClose(t, close, 420);

  // A full-screen window scaled down to the card's rectangle; what's inside is
  // scaled back so nothing squashes.
  const win = useAnimatedStyle(() => ({
    borderRadius: interpolate(t.value, [0, 1], [24, 0]),
    transform: [
      { translateY: interpolate(t.value, [0, 1], [cardTop + cardHeight / 2 - height / 2, 0]) },
      { scaleX: interpolate(t.value, [0, 1], [sx0, 1]) },
      { scaleY: interpolate(t.value, [0, 1], [sy0, 1]) },
    ],
  }));
  const inner = useAnimatedStyle(() => {
    const sx = interpolate(t.value, [0, 1], [sx0, 1]);
    const sy = interpolate(t.value, [0, 1], [sy0, 1]);
    const dy = interpolate(t.value, [0, 1], [cardTop + cardHeight / 2 - height / 2, 0]);
    return { transform: [{ scaleX: 1 / sx }, { scaleY: 1 / sy }, { translateY: -dy }] };
  });
  // The photo travels from filling the card to a square at the top.
  const photo = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(t.value, [0, 1], [cardTop + cardHeight / 2 - width / 2, 0]) },
      { scale: interpolate(t.value, [0, 1], [cardHeight / width, 1]) },
    ],
  }));
  const front = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0, 0.3], [1, 0], Extrapolation.CLAMP) }));
  const back = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0.4, 1], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: (1 - t.value) * 120 }],
  }));

  return (
    <Animated.View style={[styles.window, { width, height }, win]}>
      <Animated.View style={[{ width, height }, inner]}>
        <GestureDetector gesture={pan}>
          <Animated.View style={[{ width, height: width }, photo]}>
            <Image source={dish.photo} style={card.photo} resizeMode="cover" />
            <LinearGradient pointerEvents="none" colors={['transparent', '#111']} style={styles.fade} />
          </Animated.View>
        </GestureDetector>
        <Animated.View style={[styles.under, { top: width - 40 }, back]}>
          <Text style={[styles.title, styles.padded]}>{dish.title}</Text>
          <Scroll>
            <Body dish={dish} />
          </Scroll>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.cardText, { left: SIDE, top: cardTop, width: cardWidth, height: cardHeight }, front]}>
          <Info dish={dish} bottom={BAR} />
        </Animated.View>
        <Animated.View style={[styles.close, { top: frame.topInset + 8 }, back]}>
          <Round label="Close recipe" text="✕" onPress={close} />
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

// ---------- D2: a sheet pulled up over the photo ----------

export function Sheet({ dish, frame, t, close }: ViewProps) {
  useHardwareBack(close);
  const top = frame.topInset + 120;
  const distance = frame.height - top;
  const pan = useDragToClose(t, close, distance);
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.value) * distance }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: t.value * 0.55 }));
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrim]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close recipe" style={styles.fill} onPress={close} />
      </Animated.View>
      <Animated.View style={[styles.sheet, { top }, sheet]}>
        <GestureDetector gesture={pan}>
          <View style={styles.grip}>
            <View style={styles.handle} />
            <View style={styles.gripRow}>
              <Image source={dish.photo} style={styles.thumb} />
              <Text style={[styles.title, styles.fill]} numberOfLines={2}>{dish.title}</Text>
            </View>
          </View>
        </GestureDetector>
        <Scroll>
          <Body dish={dish} />
        </Scroll>
      </Animated.View>
    </View>
  );
}

// ---------- D3: the card turns over ----------

export function Flip({ dish, frame, t, close }: ViewProps) {
  useHardwareBack(close);
  const { width, cardTop, cardHeight } = frame;
  const size = { left: SIDE, top: cardTop, width: width - SIDE * 2, height: cardHeight };
  // Two faces swapped at the halfway point: Android's backface hiding is unreliable.
  const front = useAnimatedStyle(() => ({
    opacity: t.value < 0.5 ? 1 : 0,
    transform: [{ perspective: 1200 }, { rotateY: `${t.value * 180}deg` }],
  }));
  const back = useAnimatedStyle(() => ({
    opacity: t.value < 0.5 ? 0 : 1,
    transform: [{ perspective: 1200 }, { rotateY: `${t.value * 180 - 180}deg` }],
  }));
  const scrim = useAnimatedStyle(() => ({ opacity: t.value }));
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.black, scrim]} />
      <Animated.View pointerEvents="none" style={[styles.face, size, front]}>
        <Image source={dish.photo} style={card.photo} resizeMode="cover" />
        <Info dish={dish} bottom={BAR} />
      </Animated.View>
      <Animated.View style={[styles.face, styles.faceBack, size, back]}>
        <View style={styles.faceHead}>
          <Text style={[styles.title, styles.fill]}>{dish.title}</Text>
          <Round label="Turn the card back" text="↺" onPress={close} />
        </View>
        <Scroll>
          <Body dish={dish} />
        </Scroll>
      </Animated.View>
    </View>
  );
}

// ---------- D4: cook mode, one thing per screen ----------

const COLOURS = ['#2F5D50', '#8A4B2A', '#3D4A7A', '#6E2F4D', '#5C5A1E', '#1F5566'];

export function CookMode({ dish, frame, t, close }: ViewProps) {
  useHardwareBack(close);
  const recipe = RECIPES[dish.id];
  const [page, setPage] = useState(0); // 0 = what to get out, then one per step
  const last = recipe.steps.length;
  const go = (next: number) => {
    Haptics.selectionAsync();
    setPage(next);
  };
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.value) * frame.height }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.cook, { backgroundColor: COLOURS[page % COLOURS.length], paddingTop: frame.topInset + 8 }, rise]}>
      <View style={styles.progress}>
        {Array.from({ length: last + 1 }, (_, i) => (
          <View key={i} style={[styles.segment, i <= page && styles.segmentOn]} />
        ))}
      </View>
      <View style={styles.row}>
        <Text style={[styles.meta, styles.fill]}>{dish.title}</Text>
        <Round label="Close recipe" text="✕" onPress={close} />
      </View>
      <Animated.View key={page} entering={SlideInRight.duration(260)} style={styles.fill}>
        <Text style={styles.kicker}>{page === 0 ? 'Get these out' : `Step ${page} of ${last}`}</Text>
        {page === 0 ? (
          <ScrollView contentContainerStyle={styles.gather}>
            {recipe.ingredients.map((i) => (
              <Text key={i.name} style={[styles.big, !i.have && styles.amber]}>
                {i.have ? '' : '+ '}{i.name} <Text style={styles.amount}>{i.amount} {i.unit}</Text>
              </Text>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.middle}>
            <Text style={styles.huge}>{recipe.steps[page - 1]}</Text>
          </View>
        )}
      </Animated.View>
      <View style={[styles.actions, styles.cookActions]}>
        {page > 0 && <Action label="Back" onPress={() => go(page - 1)} />}
        <Action primary label={page === 0 ? 'Start cooking' : page === last ? 'I cooked it' : 'Next'} onPress={() => (page === last ? close() : go(page + 1))} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  window: { position: 'absolute', overflow: 'hidden', backgroundColor: '#111' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 120 },
  under: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  cardText: { position: 'absolute' },
  close: { position: 'absolute', right: 12 },
  padded: { paddingHorizontal: 20, paddingBottom: 8 },
  title: { fontFamily: FontFamily.heading, fontSize: 26, lineHeight: 32, color: '#fff' },
  scroll: { paddingBottom: BAR + 32 },
  body: { paddingHorizontal: 20, gap: 10 },
  description: { fontFamily: FontFamily.body, fontSize: 16, color: '#E8E8E8' },
  meta: { fontFamily: FontFamily.body, fontSize: 14, color: '#D0D0D0' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 },
  servings: { fontFamily: FontFamily.bodyBold, fontSize: 15, color: '#fff', minWidth: 80, textAlign: 'center' },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.5)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  roundText: { fontFamily: FontFamily.bodyBold, fontSize: 18, color: '#fff' },
  heading: { fontFamily: FontFamily.heading, fontSize: 18, color: '#fff', marginTop: 12 },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  mark: { width: 16, fontFamily: FontFamily.bodyBold, fontSize: 16, color: '#fff' },
  name: { flex: 1, fontFamily: FontFamily.body, fontSize: 16, color: '#fff' },
  amber: { color: AMBER },
  step: { flexDirection: 'row', gap: 10 },
  number: { width: 20, fontFamily: FontFamily.bodyBold, fontSize: 16, color: '#999' },
  stepText: { flex: 1, fontFamily: FontFamily.body, fontSize: 17, lineHeight: 25, color: '#fff' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  action: { flex: 1, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: '#fff', borderColor: '#fff' },
  actionText: { fontFamily: FontFamily.bodyBold, fontSize: 16, color: '#fff' },
  primaryText: { color: '#111' },
  scrim: { backgroundColor: '#000' },
  black: { backgroundColor: '#000' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: '#161616' },
  grip: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14, gap: 12 },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#555' },
  gripRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 64, height: 64, borderRadius: 16 },
  face: { position: 'absolute', overflow: 'hidden', borderRadius: 24, backgroundColor: '#222' },
  faceBack: { backgroundColor: '#1B1B1B' },
  faceHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 20, paddingBottom: 10 },
  cook: { paddingHorizontal: 24, paddingBottom: BAR + 24, gap: 16 },
  progress: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)' },
  segmentOn: { backgroundColor: '#fff' },
  kicker: { fontFamily: FontFamily.bodyBold, fontSize: 16, color: 'rgba(255,255,255,0.75)', marginTop: 8 },
  gather: { gap: 14, paddingTop: 20 },
  big: { fontFamily: FontFamily.heading, fontSize: 30, lineHeight: 36, color: '#fff' },
  amount: { fontFamily: FontFamily.body, fontSize: 16, color: 'rgba(255,255,255,0.7)' },
  middle: { flex: 1, justifyContent: 'center' },
  huge: { fontFamily: FontFamily.heading, fontSize: 38, lineHeight: 46, color: '#fff' },
  cookActions: { marginTop: 0 },
});
