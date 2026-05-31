import { Platform } from 'react-native';

// Legacy light/dark Colors for template components — do not use in AfriMarket UI
export const Colors = {
  light: { text: '#11181C', background: '#fff', tint: '#0a7ea4', icon: '#687076', tabIconDefault: '#687076', tabIconSelected: '#0a7ea4' },
  dark: { text: '#ECEDEE', background: '#151718', tint: '#fff', icon: '#9BA1A6', tabIconDefault: '#9BA1A6', tabIconSelected: '#fff' },
};

export const Fonts = Platform.select({ ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' }, default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' } });

export const Typography = {
  display: {
    fontFamily: 'InstrumentSerif_400Regular',
    color: '#F0EDE6',
  },
  displayItalic: {
    fontFamily: 'InstrumentSerif_400Regular_Italic',
    fontStyle: 'italic' as const,
    color: '#F0EDE6',
  },
  body: {
    fontFamily: 'IBMPlexSans_400Regular',
    color: '#F0EDE6',
  },
  bodyMedium: {
    fontFamily: 'IBMPlexSans_500Medium',
    color: '#F0EDE6',
  },
  bodySemiBold: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    color: '#F0EDE6',
  },
  sizes: {
    xs: 10,
    sm: 11,
    base: 13,
    md: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 32,
    hero: 40,
  },
} as const;

export const Spacing = {
  xs: 4, sm: 8, md: 12, base: 16, lg: 20, xl: 24, '2xl': 32,
} as const;

export const Radius = {
  sm: 8, md: 12, lg: 16, xl: 20, full: 999,
} as const;
