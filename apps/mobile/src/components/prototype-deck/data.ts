// PROTOTYPE (wayfinder ticket #25) — fixed sample batch, no network, no quota.
// Throwaway. Do not import from real screens.
import type { ImageSourcePropType } from 'react-native';

export interface ProtoDish {
  id: string;
  title: string;
  minutes: number;
  effort: string;
  description: string;
  photo: ImageSourcePropType;
  have: string[];
  missing: string[];
}

export const KITCHEN = [
  'huevos', 'papas', 'cebolla', 'verdeo', 'cremoso', 'milanesa', 'fideos',
  'arroz', 'salsa', 'cherry', 'morrón', 'carne picada', 'lechuga', 'batata',
];

export const DISHES: ProtoDish[] = [
  {
    id: 'tortilla',
    title: 'Tortilla de papa con verdeo',
    minutes: 35,
    effort: 'con ganas',
    description: 'Dorada por fuera, babé en el medio. La de siempre.',
    photo: require('@/assets/images/proto-tortilla.jpg'),
    have: ['papas', 'huevos', 'cebolla', 'verdeo'],
    missing: [],
  },
  {
    id: 'revuelto',
    title: 'Revuelto de cherry y cremoso',
    minutes: 15,
    effort: 'fácil',
    description: 'Diez minutos de sartén y pan tostado al lado.',
    photo: require('@/assets/images/proto-revuelto.jpg'),
    have: ['huevos', 'cherry', 'cremoso', 'verdeo'],
    missing: [],
  },
  {
    id: 'fideos',
    title: 'Fideos al pesto con cherry',
    minutes: 25,
    effort: 'fácil',
    description: 'Los cherry al horno hacen media salsa solos.',
    photo: require('@/assets/images/proto-fideos.jpg'),
    have: ['fideos', 'cherry', 'cremoso'],
    missing: ['albahaca'],
  },
  {
    id: 'milanesa',
    title: 'Milanesa napolitana con papas',
    minutes: 45,
    effort: 'con ganas',
    description: 'Sacá las milanesas del freezer un rato antes.',
    photo: require('@/assets/images/proto-milanesa.jpg'),
    have: ['milanesa', 'salsa', 'papas'],
    missing: ['muzzarella', 'jamón'],
  },
  {
    id: 'arroz',
    title: 'Arroz con pollo a la criolla',
    minutes: 50,
    effort: 'para lucirse',
    description: 'Una olla sola, y sobra para mañana.',
    photo: require('@/assets/images/proto-arroz.jpg'),
    have: ['arroz', 'morrón', 'cebolla', 'salsa'],
    missing: ['pollo', 'arvejas'],
  },
];

export function missingLabel(dish: ProtoDish) {
  return dish.missing.length === 0 ? 'Tenés todo' : `Te falta: ${dish.missing.join(', ')}`;
}
