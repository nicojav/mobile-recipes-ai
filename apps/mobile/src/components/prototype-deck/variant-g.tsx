// PROTOTYPE G — "The friend": no card, just someone telling you what they'd
// cook. Tap an underlined ingredient to rule it out and they change their mind.
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { FontFamily } from '@/constants/theme';
import { BAR_SPACE, DISHES, missingLabel } from './data';

export function VariantG() {
  const [index, setIndex] = useState(0);
  const [banned, setBanned] = useState<string[]>([]);
  const [yes, setYes] = useState(false);
  const options = DISHES.filter((d) => !d.have.some((n) => banned.includes(n)));
  const dish = options[index % Math.max(1, options.length)];
  const last = banned[banned.length - 1];

  const move = (fn: () => void) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setYes(false);
    fn();
  };

  if (!dish) {
    return (
      <View style={styles.page}>
        <Text style={styles.say}>Well, now you’ve ruled out everything.</Text>
        <Pressable accessibilityRole="button" style={styles.primary} onPress={() => move(() => setBanned([]))}>
          <Text style={styles.primaryText}>Start over</Text>
        </Pressable>
      </View>
    );
  }

  const [first, second] = dish.have;
  const word = (name: string) => (
    <Text
      style={styles.word}
      onPress={() => move(() => {
        setBanned((b) => [...b, name]);
        setIndex(0);
      })}
    >
      {name}
    </Text>
  );

  return (
    <View style={styles.page}>
      <Animated.View key={`${dish.id}-${banned.length}`} entering={FadeIn.duration(250)} style={styles.body}>
        {last && <Text style={styles.aside}>OK, no {last}.</Text>}
        <Animated.View entering={FadeInDown.delay(80)}>
          <Text style={styles.say}>With those {word(first)} and the {word(second)}, I’d make</Text>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(350)}>
          <Text style={styles.dish}>{dish.title.toLowerCase()}.</Text>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(600)}>
          <Text style={styles.aside}>
            {dish.minutes} minutes. {dish.missing.length ? `You’d need ${dish.missing.join(' and ')}.` : `${missingLabel(dish)}.`}
          </Text>
        </Animated.View>
      </Animated.View>

      {yes && (
        <Animated.View entering={ZoomIn.springify()} style={styles.reveal}>
          <Image source={dish.photo} style={styles.photo} />
        </Animated.View>
      )}

      <Text style={styles.hint}>{yes ? 'Good call.' : 'Not feeling an ingredient? Tap it.'}</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" style={styles.primary} onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); setYes(true); }}>
          <Text style={styles.primaryText}>Let’s do it</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.secondary} onPress={() => move(() => setIndex((i) => i + 1))}>
          <Text style={styles.secondaryText}>Something else</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F6EBDD', paddingHorizontal: 28, paddingTop: 72, paddingBottom: BAR_SPACE },
  body: { gap: 10 },
  say: { fontFamily: FontFamily.headingSemiBold, fontSize: 30, lineHeight: 40, color: '#2B211A' },
  word: { textDecorationLine: 'underline', color: '#B4481F' },
  dish: { fontFamily: FontFamily.heading, fontSize: 42, lineHeight: 48, color: '#B4481F' },
  aside: { fontFamily: FontFamily.body, fontSize: 17, lineHeight: 25, color: '#6B5A4B' },
  reveal: { flex: 1, paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  photo: { flex: 1, aspectRatio: 1, borderRadius: 999 },
  hint: { marginTop: 'auto', fontFamily: FontFamily.body, fontSize: 13, color: '#8D7B6B', marginBottom: 10, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 10 },
  primary: { flex: 1, minHeight: 56, borderRadius: 28, backgroundColor: '#2B211A', alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontFamily: FontFamily.bodyBold, fontSize: 16, color: '#F6EBDD' },
  secondary: { flex: 1, height: 56, borderRadius: 28, borderWidth: 2, borderColor: '#2B211A', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontFamily: FontFamily.bodyBold, fontSize: 16, color: '#2B211A' },
});
