import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { availableSlots, toISODate } from '@/lib/datetime';
import { colors, fonts } from '@/theme';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type Props = { selected: string | null; onSelect: (isoDate: string) => void };

/** Calendario mensual; los días sin horarios disponibles no se pueden elegir. */
export function Calendar({ selected, onSelect }: Props) {
  const today = new Date();
  const [month, setMonth] = useState(() => {
    const base = selected ? new Date(`${selected}T00:00:00`) : today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const year = month.getFullYear();
  const index = month.getMonth();
  const daysInMonth = new Date(year, index + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(month.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const isCurrentMonth = year === today.getFullYear() && index === today.getMonth();

  return (
    <View>
      <View style={styles.header}>
        <Pressable
          disabled={isCurrentMonth}
          onPress={() => setMonth(new Date(year, index - 1, 1))}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
        >
          <Feather name="chevron-left" size={26} color={isCurrentMonth ? '#C9CFCC' : colors.green} />
        </Pressable>
        <Text style={styles.month}>{`${MONTHS[index]} ${year}`}</Text>
        <Pressable
          onPress={() => setMonth(new Date(year, index + 1, 1))}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        >
          <Feather name="chevron-right" size={26} color={colors.green} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((day) => <Text key={day} style={[styles.cell, styles.weekday]}>{day}</Text>)}
        {cells.map((day, i) => {
          if (day === null) return <View key={`empty-${i}`} style={styles.cell} />;
          const iso = toISODate(new Date(year, index, day));
          const disabled = availableSlots(iso).length === 0;
          const active = iso === selected;
          return (
            <Pressable
              key={iso}
              style={styles.cell}
              disabled={disabled}
              onPress={() => onSelect(iso)}
              accessibilityRole="button"
              accessibilityLabel={`${MONTHS[index]} ${day}`}
              accessibilityState={{ disabled, selected: active }}
            >
              <View style={[styles.day, active && styles.dayActive]}>
                <Text style={[styles.dayText, disabled && styles.dayDisabled, active && styles.dayTextActive]}>{day}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  month: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.black },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' },
  weekday: { textAlign: 'center', lineHeight: 44, fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.grayText },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dayActive: { backgroundColor: colors.yellow },
  dayText: { fontFamily: fonts.body, fontSize: 16, color: colors.black },
  dayTextActive: { fontFamily: fonts.bodyBold },
  dayDisabled: { color: '#BFC6C3' },
});
