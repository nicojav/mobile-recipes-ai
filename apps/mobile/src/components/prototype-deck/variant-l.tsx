// PROTOTYPE (wayfinder ticket #27) — four takes on the wait. Each one covers
// the first wait (nothing yet) and the tail (dishes 3-5 still coming). Throwaway.
import { createContext, useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  SlideInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { FontFamily } from '@/constants/theme';
import { Pot } from '@/components/icons';
import { styles as card } from './variant-f';

// What the sample kitchen has switched on.
const KITCHEN = ['eggs', 'potatoes', 'onion', 'scallion', 'cherry tomatoes', 'soft cheese', 'pasta', 'rice', 'cutlets', 'tomato sauce', 'bell pepper'];
const TINTS = ['#2F4A37', '#6B4A1F', '#6E3326', '#33455C'];

// Edge cases for L3, picked from the pink bar. Condiments are left out on
// purpose: "cumin" is not worth a full screen.
export const SIZES = [11, 40, 3, 1, 0] as const;
export const KitchenSize = createContext<number>(SIZES[0]);
const BIG_KITCHEN = [...KITCHEN, 'zucchini', 'pumpkin', 'spinach', 'lettuce', 'carrots', 'leeks', 'mushrooms', 'sweet potato', 'lemon', 'apples', 'ham', 'mozzarella', 'ricotta', 'cream', 'butter', 'milk', 'chicken thighs', 'ground beef', 'hake fillets', 'chorizo', 'lentils', 'chickpeas', 'polenta', 'breadcrumbs', 'canned tomatoes', 'peas', 'puff pastry', 'empanada wrappers', 'dulce de leche'];

// A different order on every wait, so a big kitchen doesn't always lead with
// the same few things.
function shuffle(list: string[]) {
  return list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}

export interface WaitingProps {
  slow: boolean; // the provider is rate limiting us
  compact?: boolean; // a dish still to come, not the first wait
}

function useTicker(ms: number) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((v) => v + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return n;
}

function useBreath(ms = 900) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withRepeat(withTiming(1, { duration: ms }), -1, true);
  }, [v, ms]);
  return v;
}

function Line({ slow, compact, text }: WaitingProps & { text: string }) {
  return (
    <Text style={local.line}>
      {slow ? 'Busy stove right now. A few more seconds…' : compact ? 'This one is still cooking…' : text}
    </Text>
  );
}

// L1: your ingredients, lighting up as if someone were going through them.
export function Pantry(props: WaitingProps) {
  const n = useTicker(300);
  const lit = n % KITCHEN.length;
  return (
    <View style={[local.fill, local.center]}>
      <View style={local.cloud}>
        {KITCHEN.map((name, i) => {
          const on = i === lit || i === (lit + 5) % KITCHEN.length;
          return (
            <Animated.View key={name} entering={ZoomIn.delay(i * 70).springify()} style={[local.pantryChip, on && local.pantryOn]}>
              <Text style={[local.pantryText, on && local.pantryTextOn]}>{name}</Text>
            </Animated.View>
          );
        })}
      </View>
      <Line {...props} text="Looking in your kitchen…" />
    </View>
  );
}

// L2: the card itself, unfinished, with your ingredients dropping into place.
export function Shape(props: WaitingProps) {
  const n = useTicker(450);
  const [width, setWidth] = useState(0);
  const sweep = useSharedValue(0);
  useEffect(() => {
    sweep.value = withRepeat(withTiming(1, { duration: 1500 }), -1, false);
  }, [sweep]);
  const sheen = useAnimatedStyle(() => ({ transform: [{ translateX: -width + sweep.value * width * 2.2 }, { rotate: '12deg' }] }));
  return (
    <View style={local.fill} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Animated.View pointerEvents="none" style={[local.sheen, sheen]}>
        <LinearGradient start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} colors={['transparent', 'rgba(255,255,255,0.09)', 'transparent']} style={local.fill} />
      </Animated.View>
      <View style={local.skeleton}>
        <Line {...props} text="Putting a dish together…" />
        <View style={[local.bar, { width: '85%', height: 30 }]} />
        <View style={[local.bar, { width: '45%', height: 14 }]} />
        <View style={card.chips}>
          {KITCHEN.slice(0, Math.min(6, n + 1)).map((name) => (
            <Animated.View key={name} entering={SlideInDown.springify().damping(18)} style={card.chip}>
              <Text style={card.chipText}>✓ {name}</Text>
            </Animated.View>
          ))}
        </View>
        <View style={local.ghostButton} />
      </View>
    </View>
  );
}

// L3: one ingredient at a time, as big as it gets.
export function Shout(props: WaitingProps) {
  const size = useContext(KitchenSize);
  const [pool] = useState(() => shuffle(BIG_KITCHEN.slice(0, size)));
  // Few things: slow down so the loop doesn't feel like a stutter.
  const n = useTicker(pool.length <= 3 ? 1300 : 750);
  // One thing (or none): hold still.
  const turn = pool.length > 1 ? n : 0;
  const name = pool.length ? pool[turn % pool.length] : 'anything goes';
  return (
    <Animated.View style={[local.fill, local.shout, { backgroundColor: TINTS[turn % TINTS.length] }]}>
      <Text style={local.kicker}>{pool.length ? 'You’ve got' : 'Empty kitchen?'}</Text>
      <View style={local.stage}>
        <Animated.Text key={turn} entering={FadeInDown.duration(220)} exiting={FadeOutUp.duration(220)} style={local.word} adjustsFontSizeToFit numberOfLines={2}>
          {name}
        </Animated.Text>
      </View>
      <Line {...props} text="Finding something to make…" />
    </Animated.View>
  );
}

// L4: a face-down card. The grid of five is the first wait.
export function FaceDown(props: WaitingProps & { small?: boolean }) {
  const breath = useBreath();
  const style = useAnimatedStyle(() => ({ opacity: 0.35 + breath.value * 0.65, transform: [{ scale: 0.92 + breath.value * 0.12 }] }));
  return (
    <LinearGradient colors={['#3E5C45', '#22331F']} style={[local.fill, local.center]}>
      <Animated.View style={style}>
        <Pot size={props.small ? 90 : 72} color="#E9F0E4" />
      </Animated.View>
      {!props.small && <Line {...props} text="Dealing five dishes…" />}
    </LinearGradient>
  );
}

const local = StyleSheet.create({
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: 28, padding: 20 },
  line: { fontFamily: FontFamily.bodySemiBold, fontSize: 16, color: '#E8E8E8', textAlign: 'center' },
  cloud: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  pantryChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  pantryOn: { backgroundColor: '#fff' },
  pantryText: { fontFamily: FontFamily.bodySemiBold, fontSize: 15, color: '#9A9A9A' },
  pantryTextOn: { color: '#111' },
  sheen: { position: 'absolute', top: -100, bottom: -100, width: '60%' },
  skeleton: { position: 'absolute', left: 20, right: 20, bottom: 68, gap: 12 },
  bar: { borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.12)' },
  ghostButton: { height: 52, marginTop: 6, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.12)' },
  shout: { justifyContent: 'center', padding: 24, gap: 12 },
  kicker: { fontFamily: FontFamily.bodySemiBold, fontSize: 18, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  stage: { height: 180, justifyContent: 'center', overflow: 'hidden' },
  word: { position: 'absolute', left: 0, right: 0, fontFamily: FontFamily.heading, fontSize: 62, lineHeight: 72, color: '#fff', textAlign: 'center' },
});
