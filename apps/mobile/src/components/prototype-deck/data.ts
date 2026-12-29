// PROTOTYPE (wayfinder ticket #25) — fixed sample batch, no network, no quota.
// Copy is English on purpose; the real app would translate it. Throwaway.
import type { ImageSourcePropType } from 'react-native';

export interface ProtoDish {
  id: string;
  title: string;
  short: string;
  minutes: number;
  effort: string;
  description: string;
  photo: ImageSourcePropType;
  have: string[];
  missing: string[];
}

export const DISHES: ProtoDish[] = [
  {
    id: 'tortilla',
    title: 'Potato & scallion tortilla',
    short: 'Tortilla',
    minutes: 35,
    effort: 'some work',
    description: 'Golden outside, soft in the middle.',
    photo: require('@/assets/images/proto-tortilla.jpg'),
    have: ['potatoes', 'eggs', 'onion', 'scallion'],
    missing: [],
  },
  {
    id: 'scramble',
    title: 'Cherry tomato scramble',
    short: 'Scramble',
    minutes: 15,
    effort: 'easy',
    description: 'One pan, ten minutes, toast on the side.',
    photo: require('@/assets/images/proto-revuelto.jpg'),
    have: ['eggs', 'cherry tomatoes', 'soft cheese', 'scallion'],
    missing: [],
  },
  {
    id: 'pasta',
    title: 'Pesto pasta with cherry tomatoes',
    short: 'Pesto pasta',
    minutes: 25,
    effort: 'easy',
    description: 'The roasted tomatoes make half the sauce.',
    photo: require('@/assets/images/proto-fideos.jpg'),
    have: ['pasta', 'cherry tomatoes', 'soft cheese'],
    missing: ['basil'],
  },
  {
    id: 'milanesa',
    title: 'Milanesa napolitana with potatoes',
    short: 'Milanesa',
    minutes: 45,
    effort: 'some work',
    description: 'Take the cutlets out of the freezer early.',
    photo: require('@/assets/images/proto-milanesa.jpg'),
    have: ['cutlets', 'tomato sauce', 'potatoes'],
    missing: ['mozzarella', 'ham'],
  },
  {
    id: 'rice',
    title: 'Creole chicken rice',
    short: 'Chicken rice',
    minutes: 50,
    effort: 'weekend pace',
    description: 'One pot, and leftovers for tomorrow.',
    photo: require('@/assets/images/proto-arroz.jpg'),
    have: ['rice', 'bell pepper', 'onion', 'tomato sauce'],
    missing: ['chicken', 'peas'],
  },
];

export function missingLabel(dish: ProtoDish) {
  return dish.missing.length === 0 ? 'You have everything' : `Missing: ${dish.missing.join(', ')}`;
}

// Room the floating variant switcher takes at the bottom of the screen.
export const BAR_SPACE = 100;
