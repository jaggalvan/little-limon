export const colors = {
  yellow: '#F4CE14',
  green: '#495E57',
  olive: '#7E9D29',
  white: '#FFFFFF',
  black: '#111111',
  chip: '#EDEFEE',
  grayText: '#5F6B67',
  divider: '#EDEFEE',
  glassField: 'rgba(255,255,255,0.24)',
  glassBorder: 'rgba(255,255,255,0.35)',
  error: '#FFD9D2',
} as const;

// Degradado de la tarjeta translúcida que se repite en los formularios.
export const cardGradient = [
  'rgba(73,94,87,0.88)',
  'rgba(84,96,30,0.84)',
  'rgba(28,66,32,0.88)',
] as const;

export const fonts = {
  serif: 'MarkaziText_400Regular',
  serifMedium: 'MarkaziText_500Medium',
  body: 'Karla_400Regular',
  bodyMedium: 'Karla_500Medium',
  bodyBold: 'Karla_700Bold',
  bodyExtraBold: 'Karla_800ExtraBold',
} as const;
