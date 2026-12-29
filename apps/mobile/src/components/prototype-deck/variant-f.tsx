// PROTOTYPE F — "Just food": the photo is the whole screen; flick up for the
// next dish. Ingredients are a thin line; tap to open them.
import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BAR_SPACE, DISHES, missingLabel, type ProtoDish } from './data';

export function VariantF() {
  const [height, setHeight] = useState(0);
  return (
    <View style={styles.fill} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {height > 0 && (
        <FlatList
          data={DISHES}
          keyExtractor={(d) => d.id}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          onMomentumScrollEnd={() => Haptics.selectionAsync()}
          renderItem={({ item, index }) => <Page dish={item} index={index} height={height} />}
        />
      )}
    </View>
  );
}

function Page({ dish, index, height }: { dish: ProtoDish; index: number; height: number }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable accessibilityRole="button" style={{ height }} onPress={() => setOpen((o) => !o)}>
      <Image source={dish.photo} style={styles.photo} resizeMode="cover" />
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.88)']} style={styles.shade} />
      <View style={styles.info}>
        <Text style={styles.title}>{dish.title}</Text>
        <Text style={styles.meta}>{dish.minutes} min · {dish.effort}</Text>
        <View style={styles.dots}>
          {dish.have.map((n) => <View key={n} style={styles.dot} />)}
          {dish.missing.map((n) => <View key={n} style={[styles.dot, styles.dotOff]} />)}
          <Text style={styles.line}>{missingLabel(dish)}</Text>
        </View>
        {open && (
          <Animated.View entering={FadeInDown.duration(200)}>
            <Text style={styles.desc}>{dish.description}</Text>
            <Text style={styles.desc}>You have {dish.have.join(', ')}.</Text>
          </Animated.View>
        )}
        <Text style={styles.hint}>{index < DISHES.length - 1 ? '↑ swipe up' : 'that’s all five'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  photo: { position: 'absolute', width: '100%', height: '100%' },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%' },
  info: { position: 'absolute', left: 24, right: 24, bottom: BAR_SPACE, gap: 6 },
  title: { fontFamily: FontFamily.heading, fontSize: 34, lineHeight: 40, color: '#fff' },
  meta: { fontFamily: FontFamily.body, fontSize: 15, color: '#E8E8E8' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#8FD19E' },
  dotOff: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#FFB454' },
  line: { flex: 1, marginLeft: 6, fontFamily: FontFamily.bodySemiBold, fontSize: 13, color: '#fff' },
  desc: { fontFamily: FontFamily.body, fontSize: 15, lineHeight: 22, color: '#fff', marginTop: 6 },
  hint: { fontFamily: FontFamily.body, fontSize: 12, color: '#BBB', marginTop: 8, textAlign: 'center' },
});
