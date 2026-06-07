"use client";

import { useState, useEffect } from "react";
import { Search, Phone, CalendarDays } from "lucide-react";
import { getAllBookings, type Booking } from "@/lib/bookingStore";

const MONTHS_TR = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
function fmtDate(key: string): string {
  const [, m, d] = key.split("-");
  return `${parseInt(d)} ${MONTHS_TR[parseInt(m)-1]}`;
}

interface Customer {
  key: string;         // name+phone
  name: string;
  phone: string;
  bookings: Booking[];
  lastDate: string;
  totalVisits: number;
}

function buildCustomers(bookings: Booking[]): Customer[] {
  const map = new Map<string, Booking[]>();
  for (const b of bookings) {
    const k = `${b.name}|${b.phone}`;
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(b);
  }
  return Array.from(map.entries()).map(([key, bks]) => {
    const sorted = [...bks].sort((a, b) => b.date.localeCompare(a.date));
    return { key, name: bks[0].name, phone: bks[0].phone, bookings: sorted, lastDate: sorted[0].date, totalVisits: bks.length };
  }).sort((a, b) => b.lastDate.localeCompare(a.lastDate));
}

export default function MusterilerPage() {
  const [customers, setCustomers]   = useState<Customer[]>([]);
  const [search, setSearch]         = useState("");
  const [selected, setSelected]     = useState<Customer | null>(null);

  useEffect(() => {
    setCustomers(buildCustomers(getAllBookings()));
  }, []);

  const filtered = customers.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Müşteriler</h1>
        <p className="text-sm text-gray-500 mt-0.5">{customers.length} kayıtlı müşteri</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="İsim veya telefon ara…"
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-black transition-colors"/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Customer list */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-gray-400 text-sm">Müşteri bulunamadı</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map(c => (
                <button key={c.key} onClick={() => setSelected(c === selected ? null : c)}
                  className={`w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors text-left ${selected?.key === c.key ? "bg-gray-50" : ""}`}>
                  <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900">{c.name}</p>
                    <p className="text-xs text-gray-400">{c.phone || "Telefon yok"}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-gray-700">{c.totalVisits} ziyaret</p>
                    <p className="text-xs text-gray-400">{fmtDate(c.lastDate)}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Customer detail */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {!selected ? (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center px-6">
              <CalendarDays size={32} className="text-gray-200 mb-3"/>
              <p className="text-gray-400 text-sm">Detay görmek için bir müşteri seçin</p>
            </div>
          ) : (
            <div>
              <div className="px-5 py-5 border-b border-gray-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center font-bold text-lg">
                    {selected.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{selected.name}</p>
                    <p className="text-xs text-gray-400">{selected.totalVisits} toplam ziyaret</p>
                  </div>
                </div>
                {selected.phone && (
                  <a href={`https://wa.me/${selected.phone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-green-600 transition-colors">
                    <Phone size={14}/> {selected.phone}
                  </a>
                )}
              </div>
              <div className="px-5 py-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Randevu Geçmişi</p>
                <div className="space-y-2.5 max-h-72 overflow-y-auto">
                  {selected.bookings.map(b => (
                    <div key={b.id} className="flex items-start gap-3 text-xs">
                      <div className="shrink-0 w-14 font-bold text-gray-600 pt-0.5">{fmtDate(b.date)}</div>
                      <div>
                        <p className="font-semibold text-gray-800">{b.time} — {b.service}</p>
                        {b.note && <p className="text-gray-400 italic">{b.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
