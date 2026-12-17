import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  clearSession, createUser, findUserByCredentials, getSessionUser, saveSession, type User,
} from '@/db/users';

type AuthContextValue = {
  user: User | null;
  /** false si el correo o la contraseña no coinciden. */
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (input: { fullName: string; email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  // undefined = todavía se está leyendo la sesión guardada.
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    getSessionUser(db).then(setUser, () => setUser(null));
  }, [db]);

  const value = useMemo<AuthContextValue>(() => {
    const start = async (next: User) => {
      await saveSession(db, next.id);
      setUser(next);
    };
    return {
      user: user ?? null,
      signIn: async (email, password) => {
        const found = await findUserByCredentials(db, email, password);
        if (found) await start(found);
        return found !== null;
      },
      signUp: async (input) => start(await createUser(db, input)),
      signOut: async () => {
        await clearSession(db);
        setUser(null);
      },
    };
  }, [db, user]);

  if (user === undefined) return null;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return value;
}
