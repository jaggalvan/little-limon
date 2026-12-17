import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

import { FieldError } from './TextField';

type Props = {
  label: string;
  icon: ComponentProps<typeof Feather>['name'];
  value: string;
  error?: string;
  onPress: () => void;
};

/** Fila "Date: [ Select date v ]" del formulario de reservación. */
export function SelectField({ label, icon, value, error, onPress }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.right}>
        <Pressable
          onPress={onPress}
          hitSlop={4}
          style={styles.box}
          accessibilityRole="button"
          accessibilityLabel={`${label} ${value}`}
        >
          <Feather name={icon} size={16} color={colors.black} />
          <Text style={styles.value} numberOfLines={1}>{value}</Text>
          <Feather name="chevron-down" size={18} color={colors.black} />
        </Pressable>
        {!!error && <FieldError>{error}</FieldError>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontFamily: fonts.body, fontSize: 17, color: colors.white, lineHeight: 38 },
  right: { width: 176, gap: 4 },
  box: {
    height: 38,
    borderRadius: 4,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 6,
  },
  value: { flex: 1, textAlign: 'center', fontFamily: fonts.body, fontSize: 16, color: colors.black },
});
