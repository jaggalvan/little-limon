import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { Calendar } from '@/components/Calendar';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { SelectField } from '@/components/SelectField';
import { OptionSheet, Sheet } from '@/components/Sheet';
import { FieldError, TextField } from '@/components/TextField';
import { useReservationDraft } from '@/context/reservation-draft';
import type { Seating } from '@/db/reservations';
import { availableSlots, formatDate, formatSlot, isSlotInPast } from '@/lib/datetime';
import { colors, fonts } from '@/theme';

const SEATING: Seating[] = ['Indoor', 'Outdoor'];
const GUESTS = Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: String(i + 1) }));

export default function ReserveScreen() {
  const router = useRouter();
  const { draft, update } = useReservationDraft();
  const [sheet, setSheet] = useState<'date' | 'time' | 'guests' | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const closeSheet = () => setSheet(null);

  const errors = {
    seating: draft.seating ? '' : 'Choose indoor or outdoor.',
    date: draft.date ? '' : 'Select a date.',
    hour: draft.hour === null
      ? 'Select a time.'
      : draft.date && isSlotInPast(draft.date, draft.hour) ? 'This time has passed.' : '',
  };

  function submit() {
    setSubmitted(true);
    if (!errors.seating && !errors.date && !errors.hour) router.navigate('/confirm');
  }

  return (
    <Screen header>
      <BackButton onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <ScreenTitle>Book a table</ScreenTitle>

      <GlassCard style={styles.card}>
        <View>
          <View style={styles.seatingRow}>
            <Text style={styles.label}>Seating:</Text>
            <View style={styles.radios} accessibilityRole="radiogroup">
              {SEATING.map((option) => {
                const checked = draft.seating === option;
                return (
                  <Pressable
                    key={option}
                    hitSlop={10}
                    style={styles.radio}
                    accessibilityRole="radio"
                    accessibilityLabel={option}
                    accessibilityState={{ checked }}
                    aria-checked={checked}
                    onPress={() => update({ seating: option })}
                  >
                    <View style={[styles.radioCircle, checked && styles.radioCircleOn]}>
                      {checked && <View style={styles.radioDot} />}
                    </View>
                    <Text style={styles.radioText}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {submitted && !!errors.seating && <FieldError>{errors.seating}</FieldError>}
        </View>

        <SelectField
          label="Date:"
          icon="calendar"
          value={draft.date ? formatDate(draft.date) : 'Select date'}
          error={submitted ? errors.date : undefined}
          onPress={() => setSheet('date')}
        />
        <SelectField
          label="Time:"
          icon="clock"
          value={draft.hour === null ? 'Select time' : formatSlot(draft.hour)}
          error={submitted ? errors.hour : undefined}
          onPress={() => setSheet('time')}
        />
        <SelectField label="Guests:" icon="user" value={String(draft.guests)} onPress={() => setSheet('guests')} />

        <TextField
          label="Special requests:"
          placeholder="Type your message..."
          value={draft.specialRequests}
          onChangeText={(specialRequests) => update({ specialRequests })}
          multiline
          maxLength={300}
          style={styles.message}
        />
        <Button title="Reserve a table" onPress={submit} />
      </GlassCard>

      <Sheet visible={sheet === 'date'} title="Select date" onClose={closeSheet}>
        <Calendar
          selected={draft.date}
          onSelect={(date) => {
            // Si la hora elegida ya pasó en el nuevo día, hay que volver a elegirla.
            const keepHour = draft.hour !== null && !isSlotInPast(date, draft.hour);
            update({ date, hour: keepHour ? draft.hour : null });
            closeSheet();
          }}
        />
      </Sheet>
      <OptionSheet
        visible={sheet === 'time'}
        title="Select time"
        options={availableSlots(draft.date).map((hour) => ({ value: hour, label: formatSlot(hour) }))}
        selected={draft.hour}
        onSelect={(hour) => update({ hour })}
        onClose={closeSheet}
      />
      <OptionSheet
        visible={sheet === 'guests'}
        title="Guests"
        options={GUESTS}
        selected={draft.guests}
        onSelect={(guests) => update({ guests })}
        onClose={closeSheet}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 20, paddingHorizontal: 20, paddingVertical: 28, gap: 22 },
  label: { fontFamily: fonts.body, fontSize: 17, color: colors.white },
  seatingRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  radios: { flexDirection: 'row', gap: 18 },
  radio: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioCircle: {
    width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
  radioCircleOn: { borderColor: colors.yellow },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.yellow },
  radioText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.white },
  message: { minHeight: 84, paddingTop: 10, paddingBottom: 10, textAlignVertical: 'top' },
});
