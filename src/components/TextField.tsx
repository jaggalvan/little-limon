import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts } from '@/theme';

export type TextInputHandle = ComponentRef<typeof TextInput>;

type Props = TextInputProps & { label: string; error?: string; ref?: Ref<TextInputHandle> };

export function TextField({ label, error, style, ref, ...inputProps }: Props) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label.replace(':', '')}
        placeholderTextColor="rgba(255,255,255,0.8)"
        {...inputProps}
        style={[styles.input, !!error && styles.inputError, style]}
      />
      {!!error && <FieldError>{error}</FieldError>}
    </View>
  );
}

export function FieldError({ children }: { children: string }) {
  return <Text style={styles.error} accessibilityLiveRegion="polite">{children}</Text>;
}

const styles = StyleSheet.create({
  field: { gap: 5 },
  label: { fontFamily: fonts.body, fontSize: 15, color: colors.white },
  input: {
    minHeight: 42,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glassField,
    paddingHorizontal: 12,
    color: colors.white,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  inputError: { borderColor: colors.error },
  error: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.error },
});
