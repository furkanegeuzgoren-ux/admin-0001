"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Plus, X, Check, Trash2, Edit3 } from "lucide-react";
import {
  getAllBookings, adminCreateBooking, cancelBooking,
  rescheduleBooking, updateBooking, type Booking,
} from "@/lib/bookingStore";
import { getServices } from "@/lib/serviceStore";
import {
  notifyNewBooking, notifyCancellation, notifyReschedule,
} from "@/lib/whatsapp";

// ─── Constants ───────────────────────────────────────────────────
const DAYS_TR   = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
const MONTHS_TR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];

const SLOT_START  = 9;   // 09:00
const SLOT_END    = 19;  // 19:00
const SLOT_MINS   = 30;
const TOTAL_SLOTS = ((SLOT_END - SLOT_START) * 60) / SLOT_MINS; // 20

function slotLabel(idx: number): string {
  const totalMins = SLOT_START * 60 + idx * SLOT_MINS;
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
}

function timeToSlot(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return ((h - SLOT_START) * 60 + m) / SLOT_MINS;
}

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function fmtDateLong(d: Date): string {
  return `${d.getDate()} ${MONTHS_TR[d.getMonth()]} ${d.getFullYear()}`;
}

function getMonday(d: Date): Date {
  const copy = new Date(d); copy.setHours(0,0,0,0);
  const day  = copy.getDay();
  copy.setDate(copy.getDate() - (day === 0 ? 6 : day - 1));
  return copy;
}

function weekDays(monday: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    return d;
  });
}

// ─── Booking form modal ──────────────────────────────────────────
interface FormModalProps {
  initialDate?: string;
  initialTime?: string;
  booking?: Booking;          // edit mode
  onSave: (b: Booking, isNew: boolean, oldDate?: string, oldTime?: string) => void;
  onDelete?: (b: Booking) => void;
  onClose: () => void;
}

function BookingModal({ initialDate, initialTime, booking, onSave, onDelete, onClose }: FormModalProps) {
  const editing   = !!booking;
  const services  = getServices().filter(s => s.active);

  const [name, setName]       = useState(booking?.name    ?? "");
  const [phone, setPhone]     = useState(booking?.phone   ?? "");
  const [service, setService] = useState(booking?.service ?? "");
  const [date, setDate]       = useState(booking?.date    ?? initialDate ?? "");
  const [time, setTime]       = useState(booking?.time    ?? initialTime ?? "");
  const [note, setNote]       = useState(booking?.note    ?? "");
  const [confirm, setConfirm] = useState(false);

  const valid = name.trim() && service && date && time;

  const handleSave = () => {
    if (!valid) return;
    if (editing && booking) {
      const result = rescheduleBooking(booking.id, date, time);
      const updated = updateBooking(booking.id, { name, phone, service, note: note || undefined });
      if (updated) onSave(updated, false, booking.date, booking.time);
      if (result) {/* already updated via reschedule */}
    } else {
      const b = adminCreateBooking({ name: name.trim(), phone: phone.trim(), service, date, time, note: note || undefined });
      onSave(b, true);
    }
    onClose();
  };

  return (
    <Overlay onClose={onClose}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">{editing ? "Randevuyu Düzenle" : "Yeni Randevu"}</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={20}/></button>
      </div>

      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Ad Soyad *</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Müşteri adı"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors" />
        </div>

        {/* Phone */}
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Telefon</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="05XX XXX XX XX" type="tel"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors" />
        </div>

        {/* Date + Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Tarih *</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Saat *</label>
            <select value={time} onChange={e => setTime(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors">
              <option value="">Seçin</option>
              {Array.from({ length: TOTAL_SLOTS }, (_, i) => slotLabel(i)).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Service */}
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Hizmet *</label>
          <select value={service} onChange={e => setService(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors">
            <option value="">Seçin</option>
            {services.map(s => <option key={s.id} value={s.name}>{s.name} — {s.price} ₺</option>)}
          </select>
        </div>

        {/* Note */}
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Not</label>
          <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Opsiyonel not…"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors resize-none" />
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        {editing && onDelete && !confirm && (
          <button onClick={() => setConfirm(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 border border-red-200 text-red-600 text-sm font-semibold rounded-xl hover:bg-red-50 transition-colors">
            <Trash2 size={15} /> Sil
          </button>
        )}
        {confirm && (
          <button onClick={() => { onDelete!(booking!); onClose(); }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-700 transition-colors">
            <Trash2 size={15} /> Evet, Sil
          </button>
        )}
        <div className="flex-1"/>
        <button onClick={onClose} className="px-4 py-2.5 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50">İptal</button>
        <button onClick={handleSave} disabled={!valid}
          className="flex items-center gap-1.5 px-5 py-2.5 bg-black text-white text-sm font-semibold rounded-xl disabled:opacity-40 hover:bg-gray-800 transition-colors">
          <Check size={15} /> {editing ? "Güncelle" : "Kaydet"}
        </button>
      </div>
    </Overlay>
  );
}

// ─── Main calendar page ──────────────────────────────────────────
type ModalState =
  | { type: "none" }
  | { type: "create"; date: string; time: string }
  | { type: "edit";   booking: Booking };

export default function TakvimPage() {
  const [monday, setMonday]     = useState(() => getMonday(new Date()));
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [modal, setModal]       = useState<ModalState>({ type: "none" });

  const days = weekDays(monday);

  const refresh = useCallback(() => setBookings(getAllBookings()), []);
  useEffect(() => { refresh(); }, [refresh]);

  const bookingAt = (day: Date, slotIdx: number): Booking | null => {
    const key  = dateKey(day);
    const time = slotLabel(slotIdx);
    return bookings.find(b => b.date === key && b.time === time) ?? null;
  };

  const handleSave = (b: Booking, isNew: boolean, oldDate?: string, oldTime?: string) => {
    const dateLong = fmtDateLong(new Date(b.date + "T00:00:00"));
    if (isNew) {
      notifyNewBooking({ name: b.name, phone: b.phone, service: b.service, date: dateLong, time: b.time, note: b.note });
    } else if (oldDate && oldTime) {
      const oldDateLong = fmtDateLong(new Date(oldDate + "T00:00:00"));
      notifyReschedule({ name: b.name, phone: b.phone, service: b.service, date: dateLong, time: b.time, note: b.note, oldDate: oldDateLong, oldTime });
    }
    refresh();
  };

  const handleDelete = (b: Booking) => {
    cancelBooking(b.id);
    const dateLong = fmtDateLong(new Date(b.date + "T00:00:00"));
    notifyCancellation({ name: b.name, phone: b.phone, service: b.service, date: dateLong, time: b.time, note: b.note });
    refresh();
  };

  const todayKey = dateKey(new Date());

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-4 px-6 py-4 bg-white border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-1">
          <button onClick={() => setMonday(getMonday(new Date(monday.getTime() - 7*86400000)))}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"><ChevronLeft size={18}/></button>
          <button onClick={() => setMonday(getMonday(new Date(monday.getTime() + 7*86400000)))}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"><ChevronRight size={18}/></button>
        </div>
        <h2 className="font-bold text-gray-900 text-base flex-1">
          {days[0].getDate()} {MONTHS_TR[days[0].getMonth()]} — {days[6].getDate()} {MONTHS_TR[days[6].getMonth()]} {days[6].getFullYear()}
        </h2>
        <button onClick={() => setMonday(getMonday(new Date()))}
          className="px-3 py-1.5 border border-gray-200 text-gray-600 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-colors">
          Bugün
        </button>
        <button onClick={() => setModal({ type: "create", date: todayKey, time: "10:00" })}
          className="flex items-center gap-1.5 px-4 py-2 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-colors">
          <Plus size={15} /> Randevu Ekle
        </button>
      </div>

      {/* Calendar grid */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse min-w-[700px]">
          {/* Day headers */}
          <thead>
            <tr className="bg-white border-b border-gray-100 sticky top-0 z-10">
              <th className="w-16 shrink-0"/>
              {days.map((day, i) => {
                const isToday = dateKey(day) === todayKey;
                const isSun   = day.getDay() === 0;
                return (
                  <th key={i} className={`py-3 px-2 text-center font-medium border-l border-gray-100 ${isSun ? "opacity-40" : ""}`}>
                    <span className="text-xs text-gray-500 uppercase tracking-wide block">{DAYS_TR[i]}</span>
                    <span className={`text-lg font-bold mt-0.5 block ${isToday ? "text-white bg-black w-9 h-9 rounded-full flex items-center justify-center mx-auto" : "text-gray-800"}`}>
                      {day.getDate()}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Time slots */}
          <tbody>
            {Array.from({ length: TOTAL_SLOTS }, (_, slotIdx) => {
              const label    = slotLabel(slotIdx);
              const isHour   = slotIdx % 2 === 0;
              return (
                <tr key={slotIdx} className={`${isHour ? "border-t border-gray-100" : ""}`}>
                  {/* Time label */}
                  <td className={`w-16 pr-3 text-right align-top pt-1 ${isHour ? "text-xs text-gray-400 font-medium" : "opacity-0 pointer-events-none"}`}>
                    {label}
                  </td>

                  {/* Day cells */}
                  {days.map((day, di) => {
                    const booking = bookingAt(day, slotIdx);
                    const isSun   = day.getDay() === 0;
                    const isPast  = day < new Date(new Date().setHours(0,0,0,0));
                    const key     = dateKey(day);

                    return (
                      <td
                        key={di}
                        className={`border-l border-gray-100 align-top p-0.5 h-8 relative ${isSun ? "bg-gray-50/50" : ""} ${!booking && !isSun ? "hover:bg-blue-50/30 cursor-pointer" : ""}`}
                        onClick={() => {
                          if (!booking && !isSun) setModal({ type: "create", date: key, time: label });
                        }}
                      >
                        {booking && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setModal({ type: "edit", booking }); }}
                            className={`w-full h-full rounded-lg px-2 py-1 text-left text-xs font-semibold leading-tight transition-all hover:opacity-90 ${isPast ? "bg-gray-200 text-gray-500" : "bg-black text-white"}`}
                          >
                            <span className="block truncate">{booking.name}</span>
                            <span className="block truncate font-normal opacity-70">{booking.service}</span>
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {modal.type === "create" && (
        <BookingModal
          initialDate={modal.date}
          initialTime={modal.time}
          onSave={handleSave}
          onClose={() => setModal({ type: "none" })}
        />
      )}
      {modal.type === "edit" && (
        <BookingModal
          booking={modal.booking}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setModal({ type: "none" })}
        />
      )}
    </div>
  );
}

// ─── Overlay wrapper ─────────────────────────────────────────────
function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}/>
      <div className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
