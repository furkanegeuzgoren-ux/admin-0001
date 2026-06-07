"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CalendarDays, Users, Scissors, TrendingUp, Clock, Plus } from "lucide-react";
import { getAllBookings, type Booking } from "@/lib/bookingStore";
import { getServices } from "@/lib/serviceStore";

const MONTHS_TR = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];

function fmtDate(dateKey: string) {
  const [, m, d] = dateKey.split("-");
  return `${parseInt(d)} ${MONTHS_TR[parseInt(m)-1]}`;
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function weekDates(): string[] {
  const d = new Date(); d.setHours(0,0,0,0);
  const day = d.getDay();
  const monday = new Date(d); monday.setDate(d.getDate() - (day === 0 ? 6 : day-1));
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(monday); x.setDate(monday.getDate()+i);
    return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`;
  });
}

function StatCard({ label, value, sub, icon: Icon, accent }: {
  label: string; value: string|number; sub?: string; icon: React.ElementType; accent: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-black">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${accent}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [bookings, setBookings]   = useState<Booking[]>([]);
  const [serviceCount, setServiceCount] = useState(0);
  const todayKey  = today();
  const weekKeys  = weekDates();

  useEffect(() => {
    setBookings(getAllBookings());
    setServiceCount(getServices().filter(s => s.active).length);
  }, []);

  const todayBookings = bookings.filter(b => b.date === todayKey)
    .sort((a, b) => a.time.localeCompare(b.time));

  const weekBookings  = bookings.filter(b => weekKeys.includes(b.date));
  const totalCustomers = new Set(bookings.map(b => b.phone || b.name)).size;

  const upcomingToday = todayBookings.filter(b => {
    const [h, m] = b.time.split(":").map(Number);
    const now = new Date();
    return h * 60 + m >= now.getHours() * 60 + now.getMinutes();
  });

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Link
          href="/admin/takvim"
          className="flex items-center gap-2 px-4 py-2.5 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-colors"
        >
          <Plus size={16} /> Randevu Ekle
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Bugünkü Randevu"
          value={todayBookings.length}
          sub={`${upcomingToday.length} kalan`}
          icon={CalendarDays}
          accent="bg-black text-white"
        />
        <StatCard
          label="Bu Hafta"
          value={weekBookings.length}
          sub="randevu"
          icon={TrendingUp}
          accent="bg-gray-100 text-gray-700"
        />
        <StatCard
          label="Toplam Müşteri"
          value={totalCustomers}
          icon={Users}
          accent="bg-gray-100 text-gray-700"
        />
        <StatCard
          label="Aktif Hizmet"
          value={serviceCount}
          icon={Scissors}
          accent="bg-gray-100 text-gray-700"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's schedule */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Clock size={17} className="text-gray-400" /> Bugünün Programı
            </h2>
            <Link href="/admin/randevular" className="text-xs text-gray-400 hover:text-black transition-colors">
              Tümünü gör →
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {todayBookings.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-gray-400 text-sm">Bugün randevu yok</p>
                <Link href="/admin/takvim" className="text-xs text-black underline underline-offset-2 mt-2 inline-block">
                  Manuel randevu ekle
                </Link>
              </div>
            ) : (
              todayBookings.map((b) => {
                const now = new Date();
                const [h, m] = b.time.split(":").map(Number);
                const isPast = h * 60 + m < now.getHours() * 60 + now.getMinutes();
                return (
                  <div key={b.id} className={`flex items-center gap-4 px-6 py-4 ${isPast ? "opacity-50" : ""}`}>
                    <div className="w-14 shrink-0 text-center">
                      <span className="text-sm font-bold text-black">{b.time}</span>
                    </div>
                    <div className={`w-1 h-10 rounded-full shrink-0 ${isPast ? "bg-gray-200" : "bg-black"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-900 truncate">{b.name}</p>
                      <p className="text-xs text-gray-500 truncate">{b.service}</p>
                    </div>
                    {b.phone && (
                      <a
                        href={`https://wa.me/${b.phone.replace(/\D/g,"")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-gray-400 hover:text-green-600 transition-colors shrink-0"
                      >
                        {b.phone}
                      </a>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Weekly overview */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Bu Hafta</h2>
          </div>
          <div className="p-4 space-y-2">
            {weekKeys.map((key) => {
              const count = bookings.filter(b => b.date === key).length;
              const isToday = key === todayKey;
              const [, mo, dy] = key.split("-");
              const dayNames = ["Paz","Pzt","Sal","Çar","Per","Cum","Cmt"];
              const dayName  = dayNames[new Date(key).getDay()];
              return (
                <div key={key} className={`flex items-center gap-3 px-3 py-2 rounded-xl ${isToday ? "bg-black text-white" : "hover:bg-gray-50"}`}>
                  <span className={`text-xs font-semibold w-8 ${isToday ? "text-white" : "text-gray-400"}`}>{dayName}</span>
                  <span className={`text-sm font-medium flex-1 ${isToday ? "text-white" : "text-gray-700"}`}>
                    {parseInt(dy)} {MONTHS_TR[parseInt(mo)-1]}
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${count > 0 ? (isToday ? "bg-white text-black" : "bg-gray-100 text-gray-700") : "text-gray-300"}`}>
                    {count > 0 ? count : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
