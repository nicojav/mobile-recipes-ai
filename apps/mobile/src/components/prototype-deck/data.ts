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

// What the recipe view adds on top of the card (#28). Amounts are per serving.
export interface ProtoRecipe {
  calories: number;
  ingredients: { name: string; amount: number; unit: string; have: boolean }[];
  steps: string[];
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

export const RECIPES: Record<string, ProtoRecipe> = {
  tortilla: {
    calories: 420,
    ingredients: [
      { name: 'potatoes', amount: 200, unit: 'g', have: true },
      { name: 'eggs', amount: 2, unit: '', have: true },
      { name: 'onion', amount: 0.5, unit: '', have: true },
      { name: 'scallion', amount: 1, unit: 'stalk', have: true },
      { name: 'olive oil', amount: 2, unit: 'tbsp', have: true },
    ],
    steps: [
      'Peel the potatoes and slice them thin.',
      'Fry them slowly with the onion until soft, about 15 minutes.',
      'Beat the eggs with salt, then fold in the potatoes and chopped scallion.',
      'Pour into a hot pan and let the bottom set on medium heat.',
      'Flip it with a plate and give the other side 3 minutes.',
    ],
  },
  scramble: {
    calories: 310,
    ingredients: [
      { name: 'eggs', amount: 3, unit: '', have: true },
      { name: 'cherry tomatoes', amount: 100, unit: 'g', have: true },
      { name: 'soft cheese', amount: 40, unit: 'g', have: true },
      { name: 'scallion', amount: 1, unit: 'stalk', have: true },
      { name: 'bread', amount: 2, unit: 'slices', have: true },
    ],
    steps: [
      'Halve the tomatoes and blister them in a hot pan.',
      'Beat the eggs with salt and pepper.',
      'Lower the heat, pour in the eggs and stir slowly.',
      'Add the cheese off the heat. Top with scallion and toast the bread.',
    ],
  },
  pasta: {
    calories: 560,
    ingredients: [
      { name: 'pasta', amount: 100, unit: 'g', have: true },
      { name: 'cherry tomatoes', amount: 150, unit: 'g', have: true },
      { name: 'soft cheese', amount: 30, unit: 'g', have: true },
      { name: 'basil', amount: 1, unit: 'handful', have: false },
      { name: 'garlic', amount: 1, unit: 'clove', have: true },
    ],
    steps: [
      'Roast the tomatoes with garlic and oil until they burst.',
      'Boil the pasta in well salted water.',
      'Crush the basil with oil and cheese into a rough pesto.',
      'Toss everything with a splash of the pasta water.',
    ],
  },
  milanesa: {
    calories: 780,
    ingredients: [
      { name: 'cutlets', amount: 1, unit: '', have: true },
      { name: 'tomato sauce', amount: 60, unit: 'g', have: true },
      { name: 'potatoes', amount: 200, unit: 'g', have: true },
      { name: 'mozzarella', amount: 50, unit: 'g', have: false },
      { name: 'ham', amount: 1, unit: 'slice', have: false },
    ],
    steps: [
      'Take the cutlets out of the freezer to thaw.',
      'Cut the potatoes into wedges and roast them for 30 minutes.',
      'Fry or bake the cutlets until golden on both sides.',
      'Cover with sauce, ham and mozzarella.',
      'Back in the oven until the cheese bubbles.',
    ],
  },
  rice: {
    calories: 640,
    ingredients: [
      { name: 'rice', amount: 80, unit: 'g', have: true },
      { name: 'chicken', amount: 180, unit: 'g', have: false },
      { name: 'bell pepper', amount: 0.5, unit: '', have: true },
      { name: 'onion', amount: 0.5, unit: '', have: true },
      { name: 'tomato sauce', amount: 60, unit: 'g', have: true },
      { name: 'peas', amount: 40, unit: 'g', have: false },
    ],
    steps: [
      'Brown the chicken in a wide pot and set it aside.',
      'Soften the onion and pepper in the same pot.',
      'Add the sauce and rice and stir for a minute.',
      'Return the chicken, cover with twice the rice in stock and simmer for 18 minutes.',
      'Stir in the peas, cover and rest for 5 minutes.',
    ],
  },
};
