import type { SQLiteDatabase } from 'expo-sqlite';

import { fetchMenu } from '@/lib/menu-api';

export type MenuItem = {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
};

const readMenu = (db: SQLiteDatabase) => db.getAllAsync<MenuItem>('SELECT * FROM menu ORDER BY id');

/**
 * Si el menú ya está en SQLite lo lee de ahí, sin tocar el servidor.
 * Si la tabla está vacía, lo descarga y lo guarda.
 */
export async function loadMenu(db: SQLiteDatabase): Promise<MenuItem[]> {
  const stored = await readMenu(db);
  if (stored.length > 0) return stored;

  const remote = await fetchMenu();
  await db.withTransactionAsync(async () => {
    for (const item of remote) {
      await db.runAsync(
        `INSERT INTO menu (name, price, description, image, category) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (name) DO NOTHING`,
        item.name, item.price, item.description, item.image, item.category,
      );
    }
  });
  return readMenu(db);
}
