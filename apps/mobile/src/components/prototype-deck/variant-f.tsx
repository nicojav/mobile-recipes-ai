// PROTOTYPE F — "Just food" was picked. Three sideways ways to move between
// dishes (vertical paging was in doubt). Ingredients now show without a tap.
import { useRef, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, runOnJS } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BAR_SPACE, DISHES, type ProtoDish } from './data';

function useSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  return [size, (e: { nativeEvent: { layout: { width: number; height: number } } }) => setSize(e.nativeEvent.layout)] as const;
}

function Info({ dish, bottom }: { dish: ProtoDish; bottom: number }) {
  return (
    <>
      <LinearGradient pointerEvents="none" colors={['transparent', 'rgba(0,0,0,0.9)']} style={styles.shade} />
      <View style={[styles.info, { bottom }]}>
        <Text style={styles.title}>{dish.title}</Text>
        <Text style={styles.meta}>{dish.minutes} min · {dish.effort}</Text>
        <View style={styles.chips}>
          {dish.missing.map((n) => (
            <View key={n} style={[styles.chip, styles.chipMissing]}><Text style={[styles.chipText, styles.missingText]}>+ {n}</Text></View>
          ))}
          {dish.have.map((n) => (
            <View key={n} style={styles.chip}><Text style={styles.chipText}>✓ {n}</Text></View>
          ))}
        </View>
        <Pressable accessibilityRole="button" style={styles.cook} onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}>
          <Text style={styles.cookText}>Cook this</Text>
        </Pressable>
      </View>
    </>
  );
}

// F1: edge to edge, swipe sideways or tap the sides, progress bars on top.
export function Stories() {
  const [{ width, height }, onLayout] = useSize();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList<ProtoDish>>(null);
  const go = (i: number) => {
    const to = Math.max(0, Math.min(DISHES.length - 1, i));
    list.current?.scrollToIndex({ index: to });
    setIndex(to);
    Haptics.selectionAsync();
  };
  return (
    <View style={styles.fill} onLayout={onLayout}>
      {width > 0 && (
        <FlatList
          ref={list}
          data={DISHES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(d) => d.id}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item, index: i }) => (
            <View style={{ width, height }}>
              <Image source={item.photo} style={styles.photo} resizeMode="cover" />
              <Pressable accessibilityLabel="Previous dish" style={[styles.side, { left: 0 }]} onPress={() => go(i - 1)} />
              <Pressable accessibilityLabel="Next dish" style={[styles.side, { right: 0 }]} onPress={() => go(i + 1)} />
              <Info dish={item} bottom={BAR_SPACE} />
            </View>
          )}
        />
      )}
      <View style={styles.segments}>
        {DISHES.map((d, i) => <View key={d.id} style={[styles.segment, i <= index && styles.segmentOn]} />)}
      </View>
    </View>
  );
}

// F2: the photo becomes a tall card and the neighbours peek in from the sides.
export function Peek() {
  const [{ width, height }, onLayout] = useSize();
  const cardWidth = width - 48;
  return (
    <View style={[styles.fill, styles.peek]} onLayout={onLayout}>
      {width > 0 && (
        <ScrollView
          horizontal
          snapToInterval={cardWidth + 10}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: 10 }}
          onMomentumScrollEnd={() => Haptics.selectionAsync()}
        >
          {DISHES.map((d) => (
            <View key={d.id} style={[styles.card, { width: cardWidth, height: height - 56 - BAR_SPACE + 20 }]}>
              <Image source={d.photo} style={styles.photo} resizeMode="cover" />
              <Info dish={d} bottom={18} />
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

// F3: the photo stays put and cross-fades; all five sit as thumbnails below.
export function Filmstrip() {
  const [index, setIndex] = useState(0);
  const dish = DISHES[index];
  const go = (i: number) => {
    if (i < 0 || i >= DISHES.length) return;
    Haptics.selectionAsync();
    setIndex(i);
  };
  const swipe = Gesture.Pan()
    .activeOffsetX([-30, 30])
    .onEnd((e) => {
      runOnJS(go)(index + (e.translationX < 0 ? 1 : -1));
    });
  return (
    <View style={styles.fill}>
      <GestureDetector gesture={swipe}>
        <View style={styles.fill}>
          <Animated.View key={dish.id} entering={FadeIn.duration(250)} style={StyleSheet.absoluteFill}>
            <Image source={dish.photo} style={styles.photo} resizeMode="cover" />
          </Animated.View>
          <Info dish={dish} bottom={BAR_SPACE + 76} />
        </View>
      </GestureDetector>
      <View style={styles.strip}>
        {DISHES.map((d, i) => (
          <Pressable key={d.id} accessibilityRole="button" accessibilityLabel={d.title} onPress={() => go(i)} style={[styles.thumb, i === index && styles.thumbOn]}>
            <Image source={d.photo} style={styles.thumbImage} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  photo: { position: 'absolute', width: '100%', height: '100%' },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%' },
  info: { position: 'absolute', left: 20, right: 20, gap: 8 },
  title: { fontFamily: FontFamily.heading, fontSize: 30, lineHeight: 36, color: '#fff' },
  meta: { fontFamily: FontFamily.body, fontSize: 15, color: '#E8E8E8' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.18)' },
  chipMissing: { backgroundColor: 'rgba(0,0,0,0.4)', borderWidth: 1.5, borderColor: '#FFB454' },
  chipText: { fontFamily: FontFamily.bodySemiBold, fontSize: 12, color: '#fff' },
  missingText: { color: '#FFB454' },
  cook: { height: 52, marginTop: 6, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  cookText: { fontFamily: FontFamily.bodyBold, fontSize: 16, color: '#111' },
  side: { position: 'absolute', top: 0, bottom: 0, width: '30%' },
  segments: { position: 'absolute', top: 56, left: 16, right: 16, flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.4)' },
  segmentOn: { backgroundColor: '#fff' },
  peek: { paddingTop: 56 },
  card: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#222' },
  strip: { position: 'absolute', left: 20, right: 20, bottom: BAR_SPACE, flexDirection: 'row', justifyContent: 'space-between' },
  thumb: { width: 60, height: 60, borderRadius: 14, borderWidth: 3, borderColor: 'transparent', overflow: 'hidden', opacity: 0.6 },
  thumbOn: { borderColor: '#fff', opacity: 1 },
  thumbImage: { width: '100%', height: '100%' },
});
