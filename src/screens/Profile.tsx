import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BackButton } from '@/components/BackButton';
import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { ScreenTitle } from '@/components/ScreenTitle';
import { useAuth } from '@/context/auth';
import { useReservationDraft } from '@/context/reservation-draft';
import { deleteReservation, getReservations, type Reservation } from '@/db/reservations';
import { confirmAction, notify } from '@/lib/dialogs';
import { formatDate, formatSlot, isSlotInPast } from '@/lib/datetime';
import { colors, fonts } from '@/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { user, signOut } = useAuth();
  const { reset } = useReservationDraft();
  const [reservations, setReservations] = useState<Reservation[] | null>(null);
  const userId = user?.id;

  const load = useCallback(async () => {
    if (userId !== undefined) setReservations(await getReservations(db, userId));
  }, [db, userId]);

  // Se vuelve a leer cada vez que la pantalla queda al frente.
  useFocusEffect(useCallback(() => { load().catch(console.error); }, [load]));

  if (!user) return null;

  function cancel(reservation: Reservation) {
    confirmAction(
      'Cancel reservation?',
      `${formatDate(reservation.date)}, ${formatSlot(reservation.hour)}`,
      'Cancel reservation',
      () => {
        deleteReservation(db, user!.id, reservation.id)
          .then(load)
          .catch(() => notify('Error', 'The reservation could not be cancelled.'));
      },
    );
  }

  return (
    <Screen header>
      <BackButton label="Back to home" onPress={() => router.dismissTo('/')} />
      <ScreenTitle size={44}>Profile</ScreenTitle>

      <GlassCard style={styles.card}>
        <Text style={styles.name}>{user.fullName}</Text>
        <Text style={styles.text}>{user.email}</Text>
        <Button title="Sign out" variant="outline" onPress={() => { void signOut(); }} style={styles.signOut} />
      </GlassCard>

      <Text style={styles.section} accessibilityRole="header">My reservations</Text>
      {reservations?.length === 0 && <Text style={styles.empty}>You have no reservations yet.</Text>}
      {reservations?.map((r) => (
        <GlassCard key={r.id} style={styles.card}>
          <Text style={styles.date}>{formatDate(r.date)}</Text>
          <Text style={styles.text}>
            {`${formatSlot(r.hour)}  ·  ${r.guests} ${r.guests === 1 ? 'guest' : 'guests'}  ·  ${r.seating}`}
          </Text>
          {!!r.specialRequests && <Text style={styles.note}>{r.specialRequests}</Text>}
          {isSlotInPast(r.date, r.hour) ? (
            <Text style={styles.note}>Past reservation</Text>
          ) : (
            <View style={styles.actions}>
              <Button title="Edit" style={styles.action} onPress={() => { reset(r); router.navigate('/reserve'); }} />
              <Button title="Cancel" variant="olive" style={styles.action} onPress={() => cancel(r)} />
            </View>
          )}
        </GlassCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, marginTop: 12, gap: 6 },
  name: { fontFamily: fonts.serifMedium, fontSize: 30, lineHeight: 32, color: colors.white },
  signOut: { alignSelf: 'flex-start', marginTop: 8 },
  section: { fontFamily: fonts.serifMedium, fontSize: 30, color: colors.black, marginTop: 24 },
  empty: { fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.black, marginTop: 8 },
  date: { fontFamily: fonts.bodyBold, fontSize: 19, color: colors.white },
  text: { fontFamily: fonts.body, fontSize: 16, color: colors.white },
  note: { fontFamily: fonts.body, fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 10 },
  action: { flex: 1 },
});
