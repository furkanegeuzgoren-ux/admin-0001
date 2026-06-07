"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Plus, Trash2, Edit3, Phone, ChevronDown } from "lucide-react";
import { getAllBookings, cancelBooking, type Booking } from "@/lib/bookingStore";
import { notifyCancellation } from "@/lib/whatsapp";
import Link from "next/link";

const MONTHS_TR = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];

function fmtDate(key: string): string {
  const [, m, d] = key.split("-");
  return `${parseInt(d)} ${MONTHS_TR[parseInt(m)-1]}`;
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

type Filter = "upcoming" | "today" | "past" | "all";

export default function RandevularPage() {
  const [all, setAll]         = useState<Booking[]>([]);
  const [filter, setFilter]   = useState<Filter>("upcoming");
  const [search, setSearch]   = useState("");
  const [toDelete, setToDelete] = useState<Booking | null>(null);

  const refresh = useCallback(() => {
    setAll(getAllBookings().sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)));
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const todayKey = today();

  const filtered = all.filter(b => {
    const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.phone.includes(search) || b.service.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === "today")    return b.date === todayKey;
    if (filter === "upcoming") return b.date >= todayKey;
    if (filter === "past")     return b.date < todayKey;
    return true;
  });

  const handleDelete = (b: Booking) => {
    cancelBooking(b.id);
    const [y, m, d] = b.date.split("-");
    const dateLong = `${parseInt(d)} ${["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"][parseInt(m)-1]} ${y}`;
    notifyCancellation({ name: b.name, phone: b.phone, service: b.service, date: dateLong, time: b.time, note: b.note });
    setToDelete(null);
    refresh();
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Randevular</h1>
          <p className="text-sm text-gray-500 mt-0.5">{filtered.length} kayıt</p>
        </div>
        <Link href="/admin/takvim"
          className="flex items-center gap-2 px-4 py-2.5 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-colors">
          <Plus size={16} /> Yeni Randevu
        </Link>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="İsim, telefon veya hizmet ara…"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-black transition-colors" />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {(["upcoming","today","past","all"] as Filter[]).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${filter === f ? "bg-white text-black shadow-sm" : "text-gray-500 hover:text-black"}`}>
              {f === "upcoming" ? "Yaklaşan" : f === "today" ? "Bugün" : f === "past" ? "Geçmiş" : "Tümü"}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">Randevu bulunamadı</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider">
                  <th className="px-5 py-3.5 text-left font-semibold">Müşteri</th>
                  <th className="px-5 py-3.5 text-left font-semibold">Hizmet</th>
                  <th className="px-5 py-3.5 text-left font-semibold">Tarih</th>
                  <th className="px-5 py-3.5 text-left font-semibold">Saat</th>
                  <th className="px-5 py-3.5 text-left font-semibold">Telefon</th>
                  <th className="px-5 py-3.5 text-right font-semibold">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(b => {
                  const isPast = b.date < todayKey;
                  return (
                    <tr key={b.id} className={`hover:bg-gray-50 transition-colors ${isPast ? "opacity-60" : ""}`}>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-gray-900">{b.name}</span>
                        {b.note && <span className="block text-xs text-gray-400 truncate max-w-[200px]">{b.note}</span>}
                      </td>
                      <td className="px-5 py-3.5 text-gray-600 max-w-[160px] truncate">{b.service}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 font-medium ${b.date === todayKey ? "text-black" : "text-gray-700"}`}>
                          {b.date === todayKey && <span className="w-1.5 h-1.5 bg-black rounded-full"/>}
                          {fmtDate(b.date)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-gray-900">{b.time}</td>
                      <td className="px-5 py-3.5">
                        {b.phone ? (
                          <a href={`https://wa.me/${b.phone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-gray-500 hover:text-green-600 transition-colors">
                            <Phone size={13}/> {b.phone}
                          </a>
                        ) : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link href="/admin/takvim"
                            className="p-1.5 text-gray-400 hover:text-black rounded-lg hover:bg-gray-100 transition-colors">
                            <Edit3 size={15}/>
                          </Link>
                          <button onClick={() => setToDelete(b)}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                            <Trash2 size={15}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setToDelete(null)}/>
          <div className="relative bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl text-center">
            <div className="text-4xl mb-4">❌</div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">Randevuyu İptal Et</h3>
            <p className="text-sm text-gray-500 mb-1">{toDelete.name} — {toDelete.service}</p>
            <p className="font-semibold text-black mb-6">{fmtDate(toDelete.date)} {toDelete.time}</p>
            <p className="text-xs text-gray-400 mb-6">WhatsApp bildirimi otomatik gönderilecek.</p>
            <div className="flex gap-3">
              <button onClick={() => setToDelete(null)} className="flex-1 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 text-sm">Vazgeç</button>
              <button onClick={() => handleDelete(toDelete)} className="flex-1 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 text-sm">Evet, İptal Et</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
