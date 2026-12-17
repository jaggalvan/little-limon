import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'little_lemon';
const SCHEMA_VERSION = 1;

/** Se ejecuta al abrir la app: crea las tablas la primera vez. */
export async function migrate(db: SQLiteDatabase) {
  // Las llaves foráneas hay que activarlas en cada conexión.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((row?.user_version ?? 0) >= SCHEMA_VERSION) return;

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      CREATE TABLE users (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name     TEXT NOT NULL,
        email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      -- Una sola fila: el usuario con la sesión abierta.
      CREATE TABLE session (
        id      INTEGER PRIMARY KEY CHECK (id = 1),
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
      );

      -- Copia local del menú remoto, para que la app funcione sin conexión.
      CREATE TABLE menu (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        name        TEXT NOT NULL UNIQUE,
        price       REAL NOT NULL,
        description TEXT NOT NULL,
        image       TEXT NOT NULL,
        category    TEXT NOT NULL
      );

      CREATE TABLE reservations (
        id               INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        date             TEXT NOT NULL,
        hour             INTEGER NOT NULL CHECK (hour BETWEEN 0 AND 23),
        guests           INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 10),
        seating          TEXT NOT NULL CHECK (seating IN ('Indoor', 'Outdoor')),
        special_requests TEXT NOT NULL DEFAULT '',
        created_at       TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        -- Un usuario no puede tener dos mesas a la misma hora.
        UNIQUE (user_id, date, hour)
      );
    `);

    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  });
}
