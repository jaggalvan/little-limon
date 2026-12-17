/** Las fechas se guardan como 'YYYY-MM-DD' en hora local (sin zona horaria). */
export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** '2024-12-23' -> '23 / 12 / 2024', como en el diseño. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day} / ${month} / ${year}`;
}

function formatHour(hour: number): string {
  const h = hour % 24;
  return `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'am' : 'pm'}`;
}

/** 20 -> '8pm - 9pm' */
export function formatSlot(hour: number): string {
  return `${formatHour(hour)} - ${formatHour(hour + 1)}`;
}

// Horario del restaurante: primera mesa a las 12pm, última a las 9pm.
const OPENING_HOUR = 12;
const LAST_SLOT_HOUR = 21;

export function isSlotInPast(isoDate: string, hour: number, now = new Date()): boolean {
  const today = toISODate(now);
  return isoDate < today || (isoDate === today && hour <= now.getHours());
}

export function availableSlots(isoDate: string | null): number[] {
  const slots: number[] = [];
  for (let hour = OPENING_HOUR; hour <= LAST_SLOT_HOUR; hour++) {
    if (!isoDate || !isSlotInPast(isoDate, hour)) slots.push(hour);
  }
  return slots;
}
