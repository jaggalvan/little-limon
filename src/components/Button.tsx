import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts } from '@/theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'yellow' | 'olive' | 'outline';
  icon?: ReactNode;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, variant = 'yellow', icon, loading = false, style }: Props) {
  const outline = variant === 'outline';
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: loading, busy: loading }}
      style={({ pressed }) => [styles.base, styles[variant], (pressed || loading) && styles.dim, style]}
    >
      {loading ? <ActivityIndicator color={colors.black} /> : icon}
      <Text style={[styles.text, outline && styles.outlineText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 42,
    borderRadius: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  yellow: { backgroundColor: colors.yellow },
  olive: { backgroundColor: colors.olive },
  outline: { minHeight: 34, borderWidth: 1, borderColor: colors.yellow, borderRadius: 17 },
  dim: { opacity: 0.7 },
  text: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.black },
  outlineText: { fontFamily: fonts.body, fontSize: 15, color: colors.white },
});
