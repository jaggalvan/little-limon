import { StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/theme';

/** Título blanco con sombra ("Book a table", "Review and Confirm"). */
export function ScreenTitle({ children, size = 58 }: { children: string; size?: number }) {
  return (
    <Text accessibilityRole="header" style={[styles.title, { fontSize: size, lineHeight: size * 1.15 }]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.serifMedium,
    color: colors.white,
    textAlign: 'center',
    textShadowColor: 'rgba(20,40,35,0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
});
