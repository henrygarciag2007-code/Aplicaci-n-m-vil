import { StyleSheet, TextStyle } from 'react-native';

const base: TextStyle = {
  fontFamily: 'System',
};

export const typography = StyleSheet.create({
  displayLarge: { ...base, fontSize: 32, fontWeight: '800', letterSpacing: -0.5, lineHeight: 38 },
  displayMedium: { ...base, fontSize: 24, fontWeight: '700', letterSpacing: -0.3, lineHeight: 30 },
  titleLarge: { ...base, fontSize: 20, fontWeight: '700', letterSpacing: -0.2, lineHeight: 26 },
  titleMedium: { ...base, fontSize: 16, fontWeight: '600', letterSpacing: 0, lineHeight: 22 },
  bodyLarge: { ...base, fontSize: 15, fontWeight: '400', letterSpacing: 0.1, lineHeight: 22 },
  bodyMedium: { ...base, fontSize: 13, fontWeight: '400', letterSpacing: 0.1, lineHeight: 18 },
  labelLarge: {
    ...base,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    lineHeight: 16,
  },
  labelSmall: {
    ...base,
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    lineHeight: 14,
  },
});
