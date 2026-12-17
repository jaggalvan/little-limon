import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { Reservation, Seating } from '@/db/reservations';

/** Lo que se va llenando en "Book a table" antes de confirmar. */
export type Draft = {
  id: number | null; // id de la reservación que se está editando, o null si es nueva
  date: string | null;
  hour: number | null;
  guests: number;
  seating: Seating | null;
  specialRequests: string;
};

const EMPTY: Draft = { id: null, date: null, hour: null, guests: 1, seating: null, specialRequests: '' };

type DraftContextValue = {
  draft: Draft;
  update: (changes: Partial<Draft>) => void;
  reset: (from?: Reservation) => void;
};

const DraftContext = createContext<DraftContextValue | null>(null);

export function ReservationDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const value = useMemo<DraftContextValue>(
    () => ({
      draft,
      update: (changes) => setDraft((current) => ({ ...current, ...changes })),
      reset: (from) => setDraft(from ? { ...from } : EMPTY),
    }),
    [draft],
  );
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useReservationDraft() {
  const value = useContext(DraftContext);
  if (!value) throw new Error('useReservationDraft debe usarse dentro de <ReservationDraftProvider>');
  return value;
}
