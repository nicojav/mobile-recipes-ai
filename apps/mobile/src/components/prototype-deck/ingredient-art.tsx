// PROTOTYPE — rough hand-drawn SVG ingredients for variant E only.
import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

const ART: Record<string, ReactNode> = {
  huevos: (<><Ellipse cx={22} cy={30} rx={15} ry={19} fill="#FFF6E6" stroke="#C9A77A" strokeWidth={2} /><Ellipse cx={41} cy={36} rx={14} ry={17} fill="#F3DCB8" stroke="#C9A77A" strokeWidth={2} /></>),
  papas: (<><Ellipse cx={28} cy={32} rx={24} ry={18} fill="#C99A55" /><Circle cx={20} cy={28} r={2} fill="#8A6530" /><Circle cx={36} cy={38} r={2} fill="#8A6530" /><Circle cx={38} cy={25} r={1.5} fill="#8A6530" /></>),
  batata: (<Path d="M6 40 C12 22 34 12 56 14 C52 32 34 52 6 40 Z" fill="#A9533A" />),
  cebolla: (<><Path d="M30 6 C34 16 54 20 54 38 C54 50 43 56 30 56 C17 56 6 50 6 38 C6 20 26 16 30 6 Z" fill="#C87B3C" /><Path d="M30 12 C18 26 18 44 26 55 M30 12 C42 26 42 44 34 55" stroke="#E9B073" strokeWidth={2} fill="none" /></>),
  verdeo: (<><Path d="M18 56 L34 6 M28 56 L44 8 M24 56 L22 10" stroke="#3F8A3C" strokeWidth={6} strokeLinecap="round" /><Path d="M18 56 L24 38 M28 56 L32 42 M24 56 L23 40" stroke="#F4F4DC" strokeWidth={7} strokeLinecap="round" /></>),
  cremoso: (<><Path d="M6 24 L42 12 L56 24 L56 46 L6 46 Z" fill="#F7E5A1" stroke="#D5B95A" strokeWidth={2} /><Path d="M6 24 L56 24" stroke="#D5B95A" strokeWidth={2} /></>),
  muzzarella: (<><Ellipse cx={30} cy={34} rx={23} ry={20} fill="#FFFDF2" stroke="#D8D0B4" strokeWidth={2} /><Path d="M24 14 Q30 8 36 14" stroke="#D8D0B4" strokeWidth={3} fill="none" /></>),
  cherry: (<><Circle cx={20} cy={38} r={14} fill="#D8392B" /><Circle cx={42} cy={32} r={13} fill="#E4503A" /><Path d="M20 24 Q28 6 44 10 M42 19 L38 9" stroke="#3F8A3C" strokeWidth={3} fill="none" /></>),
  'morrón': (<><Path d="M10 22 C18 12 26 22 30 18 C34 22 44 12 50 22 C58 36 48 56 38 52 C34 50 26 50 22 52 C12 56 2 36 10 22 Z" fill="#C92F25" /><Path d="M30 18 Q30 8 38 6" stroke="#3F8A3C" strokeWidth={5} fill="none" /></>),
  milanesa: (<Path d="M8 30 C10 14 30 8 46 16 C60 24 56 46 40 50 C24 56 6 48 8 30 Z" fill="#C8842F" stroke="#9A5E18" strokeWidth={3} strokeDasharray="3 3" />),
  fideos: (<><Path d="M10 10 Q24 30 14 52 M20 8 Q34 30 24 54 M30 8 Q44 30 34 54 M40 10 Q52 30 44 52" stroke="#E5B93C" strokeWidth={4} fill="none" /><Rect x={8} y={26} width={46} height={9} rx={3} fill="#B3372B" /></>),
  arroz: (<><Path d="M6 32 L54 32 C52 48 42 54 30 54 C18 54 8 48 6 32 Z" fill="#3C5BA9" /><Path d="M8 32 C14 14 46 14 52 32 Z" fill="#FFFDF4" /></>),
  salsa: (<><Rect x={14} y={14} width={32} height={42} rx={6} fill="#B72D22" /><Rect x={18} y={6} width={24} height={10} rx={2} fill="#8D9296" /><Rect x={14} y={28} width={32} height={14} fill="#FFF1D0" /></>),
  'carne picada': (<><Ellipse cx={30} cy={36} rx={25} ry={17} fill="#A83E3E" /><Path d="M14 32 q5 -6 9 0 t9 0 t9 0 M16 42 q5 -6 9 0 t9 0 t9 0" stroke="#E79C93" strokeWidth={2.5} fill="none" /></>),
  lechuga: (<><Circle cx={30} cy={32} r={23} fill="#6FAE45" /><Path d="M30 54 C28 36 16 30 12 22 M30 54 C32 36 44 30 48 22 M30 50 L30 14" stroke="#C7E29B" strokeWidth={3} fill="none" /></>),
  albahaca: (<><Path d="M30 54 C8 44 8 20 26 8 C44 20 46 42 30 54 Z" fill="#3F8A3C" /><Path d="M30 54 L27 14" stroke="#A9D18E" strokeWidth={2} /></>),
  'jamón': (<><Path d="M8 24 Q30 6 52 24 Q58 48 30 52 Q4 50 8 24 Z" fill="#E58A8A" stroke="#C56565" strokeWidth={3} /><Circle cx={32} cy={30} r={6} fill="#F6C6C0" /></>),
  pollo: (<><Path d="M10 40 C6 18 32 8 42 24 C48 34 40 46 28 46 C20 52 12 50 10 40 Z" fill="#E9B073" /><Path d="M40 40 L52 52" stroke="#FFF6E6" strokeWidth={8} strokeLinecap="round" /></>),
  arvejas: (<><Path d="M6 34 Q30 58 54 26 Q28 36 6 34 Z" fill="#4E8F34" /><Circle cx={20} cy={34} r={6} fill="#8CC653" /><Circle cx={31} cy={34} r={6} fill="#8CC653" /><Circle cx={42} cy={31} r={6} fill="#8CC653" /></>),
};

export function IngredientArt({ name, size }: { name: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60">
      {ART[name] ?? <Circle cx={30} cy={30} r={22} fill="#FFF8EC" stroke="#8A5A06" strokeWidth={2} />}
    </Svg>
  );
}
