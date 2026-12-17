import type { SQLiteDatabase } from 'expo-sqlite';

import { hashPassword, verifyPassword } from '@/lib/password';

export type User = { id: number; fullName: string; email: string };
type UserRow = { id: number; full_name: string; email: string; password_hash: string };

const toUser = (row: UserRow): User => ({ id: row.id, fullName: row.full_name, email: row.email });

export class EmailTakenError extends Error {}

export async function createUser(
  db: SQLiteDatabase,
  input: { fullName: string; email: string; password: string },
): Promise<User> {
  const passwordHash = await hashPassword(input.password);
  const result = await db.runAsync(
    `INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)
     ON CONFLICT (email) DO NOTHING`,
    input.fullName, input.email, passwordHash,
  );
  if (result.changes === 0) throw new EmailTakenError();
  return { id: result.lastInsertRowId, fullName: input.fullName, email: input.email };
}

/** Devuelve el usuario si el correo y la contraseña coinciden; si no, null. */
export async function findUserByCredentials(
  db: SQLiteDatabase,
  email: string,
  password: string,
): Promise<User | null> {
  const row = await db.getFirstAsync<UserRow>('SELECT * FROM users WHERE email = ?', email);
  if (!row || !(await verifyPassword(password, row.password_hash))) return null;
  return toUser(row);
}

export async function getSessionUser(db: SQLiteDatabase): Promise<User | null> {
  const row = await db.getFirstAsync<UserRow>(
    'SELECT users.* FROM users JOIN session ON session.user_id = users.id',
  );
  return row ? toUser(row) : null;
}

export async function saveSession(db: SQLiteDatabase, userId: number) {
  await db.runAsync('INSERT OR REPLACE INTO session (id, user_id) VALUES (1, ?)', userId);
}

export async function clearSession(db: SQLiteDatabase) {
  await db.runAsync('DELETE FROM session');
}
