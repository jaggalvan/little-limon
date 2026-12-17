import type { SQLiteDatabase } from 'expo-sqlite';

export type Seating = 'Indoor' | 'Outdoor';

export type ReservationInput = {
  date: string; // YYYY-MM-DD
  hour: number; // 20 = 8pm - 9pm
  guests: number;
  seating: Seating;
  specialRequests: string;
};
export type Reservation = ReservationInput & { id: number };

export class SlotTakenError extends Error {}

const COLUMNS = 'id, date, hour, guests, seating, special_requests AS specialRequests';

export function getReservations(db: SQLiteDatabase, userId: number): Promise<Reservation[]> {
  return db.getAllAsync<Reservation>(
    `SELECT ${COLUMNS} FROM reservations WHERE user_id = ? ORDER BY date, hour`,
    userId,
  );
}

/** Crea la reservación, o actualiza la existente si se pasa un id. */
export async function saveReservation(
  db: SQLiteDatabase,
  userId: number,
  r: ReservationInput,
  id: number | null,
) {
  // Se excluye la propia reservación para poder editarla sin cambiar la hora.
  const conflict = await db.getFirstAsync(
    'SELECT id FROM reservations WHERE user_id = ? AND date = ? AND hour = ? AND id <> ?',
    userId, r.date, r.hour, id ?? -1,
  );
  if (conflict) throw new SlotTakenError();

  if (id === null) {
    await db.runAsync(
      `INSERT INTO reservations (user_id, date, hour, guests, seating, special_requests)
       VALUES (?, ?, ?, ?, ?, ?)`,
      userId, r.date, r.hour, r.guests, r.seating, r.specialRequests,
    );
  } else {
    await db.runAsync(
      `UPDATE reservations SET date = ?, hour = ?, guests = ?, seating = ?, special_requests = ?
       WHERE id = ? AND user_id = ?`,
      r.date, r.hour, r.guests, r.seating, r.specialRequests, id, userId,
    );
  }
}

export async function deleteReservation(db: SQLiteDatabase, userId: number, id: number) {
  await db.runAsync('DELETE FROM reservations WHERE id = ? AND user_id = ?', id, userId);
}
