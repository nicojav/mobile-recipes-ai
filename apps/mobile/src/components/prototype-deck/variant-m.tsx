// PROTOTYPE (wayfinder ticket #26) — moving through and comparing a batch.
import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, SlideInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { DISHES, missingLabel, type ProtoDish } from './data';
import { Carousel, type CarouselControls } from './variant-f';

const AMBER = '#FFB454';
const counterText = (index: number) => `${index + 1} of ${DISHES.length}`;
const atEnd = (index: number) => index >= DISHES.length;
const missingColor = (dish: ProtoDish) => (dish.missing.length ? AMBER : '#BDBDBD');

// M0 — the baseline: a counter and the swipe.
export const SwipeOnly = () => (
  <Carousel header={({ index }) => (atEnd(index) ? null : <Text style={[styles.header, styles.counter]}>{counterText(index)}</Text>)} />
);

// M1 — tap the counter for a text-led list, within thumb reach.
export const List = () => <Carousel header={(c) => <ListHeader {...c} />} />;

function ListHeader({ index, goTo }: CarouselControls) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  if (atEnd(index)) return null;
  return (
    <>
      <Pressable accessibilityRole="button" style={[styles.header, styles.pill]} hitSlop={10} onPress={() => setOpen(true)}>
        <Text style={styles.counter}>{counterText(index)}  ▾</Text>
      </Pressable>
      {open && (
        <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)} style={styles.backdrop}>
          <Pressable accessibilityLabel="Close list" style={styles.fill} onPress={() => setOpen(false)} />
          <Animated.View entering={SlideInDown.duration(220)} style={[styles.sheet, { paddingBottom: insets.bottom + 68 }]}>
            {DISHES.map((d, i) => (
              <Pressable key={d.id} accessibilityRole="button" style={[styles.row, i === index && styles.rowCurrent]} onPress={() => { goTo(i); setOpen(false); }}>
                <Image source={d.photo} style={styles.thumb} />
                <View style={styles.fill}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{d.title}</Text>
                  <Text style={[styles.rowSub, { color: missingColor(d) }]} numberOfLines={1}>{missingLabel(d)}</Text>
                </View>
                <Text style={styles.rowSub}>{d.minutes} min</Text>
              </Pressable>
            ))}
          </Animated.View>
        </Animated.View>
      )}
    </>
  );
}

// M2 — five segments you can tap or drag across. Amber = something missing.
export const Scrub = () => <Carousel header={(c) => <ScrubHeader {...c} />} />;

const SEG = 34;

function ScrubHeader({ index, goTo }: CarouselControls) {
  const [dragging, setDragging] = useState(false);
  const last = useRef(index);
  if (atEnd(index)) return null;
  const jump = (x: number) => {
    const i = Math.max(0, Math.min(DISHES.length - 1, Math.floor(x / SEG)));
    if (i === last.current) return;
    last.current = i;
    goTo(i);
  };
  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onBegin((e) => {
      last.current = index;
      setDragging(true);
      jump(e.x);
    })
    .onUpdate((e) => jump(e.x))
    .onFinalize(() => setDragging(false));
  return (
    <>
      <GestureDetector gesture={pan}>
        <View style={[styles.header, styles.segments]}>
          {DISHES.map((d, i) => (
            <View key={d.id} style={styles.segment}>
              <View style={[styles.segmentBar, { backgroundColor: d.missing.length ? AMBER : '#fff', opacity: i === index ? 1 : 0.35, height: i === index ? 8 : 4 }]} />
            </View>
          ))}
        </View>
      </GestureDetector>
      {dragging && (
        <View pointerEvents="none" style={styles.scrubLabel}>
          <Text style={styles.counter}>{DISHES[index].short}</Text>
        </View>
      )}
    </>
  );
}

// M3 — swipe the card down (or tap the counter) to see all five photos.
export function ZoomOut() {
  const [open, setOpen] = useState(false);
  const show = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOpen(true);
  };
  const down = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetY(30)
    .failOffsetX([-20, 20])
    .onEnd((e) => {
      if (e.translationY > 60) show();
    });
  return (
    <GestureDetector gesture={down}>
      <View style={styles.fill}>
        <Carousel
          header={({ index, goTo }) => (
            <>
              {!atEnd(index) && (
                <Pressable accessibilityRole="button" style={[styles.header, styles.pill]} hitSlop={10} onPress={show}>
                  <Text style={styles.counter}>{counterText(index)}  ▦</Text>
                </Pressable>
              )}
              {open && <Mosaic current={index} onPick={(i) => { goTo(i); setOpen(false); }} />}
            </>
          )}
        />
      </View>
    </GestureDetector>
  );
}

function Mosaic({ current, onPick }: { current: number; onPick: (i: number) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)} style={styles.mosaic}>
      <ScrollView contentContainerStyle={[styles.tiles, { paddingBottom: insets.bottom + 68 }]}>
        {DISHES.map((d, i) => (
          <Animated.View key={d.id} entering={ZoomIn.delay(i * 40).duration(200)} style={i === DISHES.length - 1 ? styles.tileWide : styles.tileHalf}>
            <Pressable accessibilityRole="button" style={[styles.tile, i === current && styles.tileCurrent]} onPress={() => onPick(i)}>
              <Image source={d.photo} style={styles.tilePhoto} resizeMode="cover" />
              <View style={styles.tileText}>
                <Text style={styles.rowTitle} numberOfLines={1}>{d.short}</Text>
                <Text style={[styles.rowSub, { color: missingColor(d) }]}>
                  {d.minutes} min · {d.missing.length ? `${d.missing.length} missing` : 'all here'}
                </Text>
              </View>
            </Pressable>
          </Animated.View>
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { position: 'absolute', top: 10, alignSelf: 'center' },
  counter: { fontFamily: FontFamily.bodyBold, fontSize: 14, lineHeight: 34, color: '#fff' },
  pill: { paddingHorizontal: 14, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: { padding: 12, gap: 4, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#1C1C1E' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 14 },
  rowCurrent: { backgroundColor: 'rgba(255,255,255,0.12)' },
  thumb: { width: 56, height: 56, borderRadius: 12 },
  rowTitle: { fontFamily: FontFamily.bodySemiBold, fontSize: 14, color: '#fff' },
  rowSub: { fontFamily: FontFamily.body, fontSize: 12, color: '#BDBDBD' },
  segments: { flexDirection: 'row', height: 34 },
  segment: { width: SEG, height: 34, justifyContent: 'center', paddingHorizontal: 2 },
  segmentBar: { borderRadius: 4 },
  scrubLabel: { position: 'absolute', top: 60, alignSelf: 'center', paddingHorizontal: 14, borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.8)' },
  mosaic: { position: 'absolute', top: 56, left: 0, right: 0, bottom: 0, backgroundColor: '#000' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, paddingHorizontal: 16 },
  tileHalf: { width: '48.5%' },
  tileWide: { width: '100%' },
  tile: { height: 190, borderRadius: 18, overflow: 'hidden', backgroundColor: '#222', borderWidth: 2, borderColor: 'transparent' },
  tileCurrent: { borderColor: '#fff' },
  tilePhoto: { flex: 1, width: '100%' },
  tileText: { paddingHorizontal: 10, paddingVertical: 8 },
});
