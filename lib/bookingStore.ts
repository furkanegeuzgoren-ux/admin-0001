/**
 * Booking Store — localStorage CRUD katmanı
 *
 * Tüm veri erişimi bu modül üzerinden geçer.
 * Backend'e geçerken sadece bu dosyadaki fonksiyonları API çağrısıyla
 * değiştirmeniz yeterli; bileşenler değişmez.
 */

export interface Booking {
  id: string;
  name: string;
  phone: string;
  service: string;
  date: string;     // "YYYY-MM-DD"
  time: string;     // "HH:MM"
  note?: string;
  createdAt: string;
}

const BOOKINGS_KEY = "zk_bookings";
const BLOCKED_KEY  = "zk_blocked_days";
const MY_IDS_KEY   = "zk_my_booking_ids";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function readAll(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeAll(bookings: Booking[]): void {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}

function saveMyId(id: string): void {
  const ids: string[] = readMyIds();
  localStorage.setItem(MY_IDS_KEY, JSON.stringify([...ids, id]));
}

function readMyIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(MY_IDS_KEY) || "[]");
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function createBooking(
  data: Omit<Booking, "id" | "createdAt">
): Booking {
  const booking: Booking = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  writeAll([...readAll(), booking]);
  saveMyId(booking.id);
  // keep legacy bookedSlots key in sync for the admin calendar
  syncLegacySlots();
  return booking;
}

export function getBookingById(id: string): Booking | undefined {
  return readAll().find((b) => b.id === id);
}

export function getAllBookings(): Booking[] {
  return readAll();
}

export function getMyBookings(): Booking[] {
  const ids = readMyIds();
  return readAll().filter((b) => ids.includes(b.id));
}

/** Admin: create a booking without storing in "my" bookings */
export function adminCreateBooking(data: Omit<Booking, "id" | "createdAt">): Booking {
  const booking: Booking = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  writeAll([...readAll(), booking]);
  syncLegacySlots();
  return booking;
}

export function updateBooking(id: string, data: Partial<Omit<Booking, "id" | "createdAt">>): Booking | undefined {
  const all = readAll();
  const idx = all.findIndex((b) => b.id === id);
  if (idx === -1) return undefined;
  all[idx] = { ...all[idx], ...data };
  writeAll(all);
  syncLegacySlots();
  return all[idx];
}

export function getBookingsForDate(dateKey: string): Booking[] {
  return readAll().filter((b) => b.date === dateKey);
}

export function getBookingsForWeek(startDate: Date): Booking[] {
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    dates.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`);
  }
  return readAll().filter((b) => dates.includes(b.date));
}

export function cancelBooking(id: string): Booking | undefined {
  const all = readAll();
  const booking = all.find((b) => b.id === id);
  if (!booking) return undefined;
  writeAll(all.filter((b) => b.id !== id));
  syncLegacySlots();
  return booking;
}

export function rescheduleBooking(
  id: string,
  newDate: string,
  newTime: string
): { old: Booking; updated: Booking } | undefined {
  const all = readAll();
  const idx = all.findIndex((b) => b.id === id);
  if (idx === -1) return undefined;

  const old = { ...all[idx] };
  all[idx] = { ...old, date: newDate, time: newTime };
  writeAll(all);
  syncLegacySlots();
  return { old, updated: all[idx] };
}

/** Returns all booked times for a given date key (YYYY-MM-DD) */
export function getBookedTimesForDate(dateKey: string): string[] {
  return readAll()
    .filter((b) => b.date === dateKey)
    .map((b) => b.time);
}

// ---------------------------------------------------------------------------
// Blocked days (admin)
// ---------------------------------------------------------------------------
export function getBlockedDays(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(BLOCKED_KEY) || "[]");
  } catch {
    return [];
  }
}

export function setBlockedDays(days: string[]): void {
  localStorage.setItem(BLOCKED_KEY, JSON.stringify(days));
}

// ---------------------------------------------------------------------------
// Legacy compatibility — keeps old "bookedSlots" key in sync for AdminPanel
// ---------------------------------------------------------------------------
function syncLegacySlots(): void {
  const map: Record<string, string[]> = {};
  for (const b of readAll()) {
    if (!map[b.date]) map[b.date] = [];
    map[b.date].push(b.time);
  }
  localStorage.setItem("bookedSlots", JSON.stringify(map));
}
