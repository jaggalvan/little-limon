import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { FieldError } from '@/components/TextField';
import { useAuth } from '@/context/auth';
import { useReservationDraft } from '@/context/reservation-draft';
import { saveReservation, SlotTakenError } from '@/db/reservations';
import { formatDate, formatSlot, isSlotInPast } from '@/lib/datetime';
import { colors, fonts } from '@/theme';

export default function ConfirmScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { user } = useAuth();
  const { draft } = useReservationDraft();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const { id, date, hour, guests, seating } = draft;
  // Solo pasa si se abre esta pantalla directamente, sin llenar el formulario.
  if (!user || !date || hour === null || !seating) return <Redirect href="/reserve" />;
  const specialRequests = draft.specialRequests.trim();

  const goToForm = () => router.dismissTo('/reserve');

  async function confirm() {
    if (saving || !user || !date || hour === null || !seating) return;
    if (isSlotInPast(date, hour)) {
      setError('This time has passed. Tap Edit to choose another one.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveReservation(db, user.id, { date, hour, guests, seating, specialRequests }, id);
      // Quita el formulario del historial para no confirmar dos veces al volver.
      router.dismissTo('/');
      router.push('/success');
    } catch (e) {
      setError(
        e instanceof SlotTakenError
          ? 'You already have a reservation at that time. Tap Edit to change it.'
          : 'Your reservation could not be saved. Please try again.',
      );
      setSaving(false);
    }
  }

  return (
    <Screen header>
      <BackButton onPress={goToForm} />
      <ScreenTitle size={38}>Review and Confirm</ScreenTitle>

      <GlassCard style={styles.card}>
        <Text style={styles.heading}>Reservation Details</Text>
        <Row label="Date:" value={formatDate(date)} />
        <Row label="Time:" value={formatSlot(hour)} />
        <Row label="Guests:" value={String(guests)} />
        <Row label="Seating:" value={seating} />
        <View style={styles.requests}>
          <Text style={styles.label}>Special requests:</Text>
          <Text style={styles.requestsBox}>{specialRequests || 'None'}</Text>
        </View>

        {!!error && <FieldError>{error}</FieldError>}
        <View style={styles.actions}>
          <Button
            title="Edit"
            icon={<Feather name="edit" size={17} color={colors.black} />}
            onPress={goToForm}
            style={styles.action}
          />
          <Button
            title="Confirm"
            variant="olive"
            icon={<Feather name="check" size={17} color={colors.black} />}
            loading={saving}
            onPress={confirm}
            style={styles.action}
          />
        </View>
      </GlassCard>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, styles.rowLabel]}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 28, paddingHorizontal: 22, paddingVertical: 32, gap: 22 },
  heading: { fontFamily: fonts.body, fontSize: 18, color: colors.white, textAlign: 'center', marginBottom: 8 },
  row: { flexDirection: 'row' },
  rowLabel: { width: 116 },
  label: { fontFamily: fonts.body, fontSize: 16, color: colors.white },
  value: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 17, color: colors.white },
  requests: { gap: 8 },
  requestsBox: {
    borderWidth: 1, borderColor: colors.glassBorder, borderRadius: 14, padding: 12,
    fontFamily: fonts.body, fontSize: 15, lineHeight: 19, color: colors.white,
  },
  actions: { flexDirection: 'row', gap: 16, marginTop: 8 },
  action: { flex: 1, paddingHorizontal: 8 },
});
