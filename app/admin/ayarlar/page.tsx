"use client";

import { useState, useEffect } from "react";
import { Check, Eye, EyeOff, Plus, X } from "lucide-react";
import { getSettings, saveSettings, type Settings } from "@/lib/settingsStore";
import { getBlockedDays, setBlockedDays } from "@/lib/bookingStore";

const DAY_LABELS = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
const MONTHS_TR  = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];

function fmtDateKey(key: string): string {
  const [y, m, d] = key.split("-");
  return `${parseInt(d)} ${MONTHS_TR[parseInt(m)-1]} ${y}`;
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">{children}</h2>;
}

export default function AyarlarPage() {
  const [settings, setSettings]   = useState<Settings | null>(null);
  const [blocked, setBlocked]     = useState<string[]>([]);
  const [newBlock, setNewBlock]   = useState("");
  const [showPin, setShowPin]     = useState(false);
  const [newPin, setNewPin]       = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [saved, setSaved]         = useState(false);

  useEffect(() => {
    setSettings(getSettings());
    setBlocked(getBlockedDays().filter(d => d >= todayKey()).sort());
  }, []);

  if (!settings) return null;

  const handleSaveGeneral = () => {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSavePin = () => {
    if (!newPin || newPin !== confirmPin) return;
    saveSettings({ ...settings, pin: newPin });
    setNewPin(""); setConfirmPin("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addBlock = () => {
    if (!newBlock || blocked.includes(newBlock)) return;
    const updated = [...blocked, newBlock].sort();
    setBlocked(updated);
    setBlockedDays(updated);
    setNewBlock("");
  };

  const removeBlock = (key: string) => {
    const updated = blocked.filter(d => d !== key);
    setBlocked(updated);
    setBlockedDays(updated);
  };

  const updateHours = (day: number, field: "open" | "close" | "closed", value: string | boolean) => {
    setSettings(s => s ? ({
      ...s,
      workingHours: {
        ...s.workingHours,
        [day]: { ...s.workingHours[day], [field]: value },
      },
    }) : s);
  };

  return (
    <div className="p-6 lg:p-8 space-y-10 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ayarlar</h1>
        <p className="text-sm text-gray-500 mt-0.5">Salon bilgileri ve sistem yapılandırması</p>
      </div>

      {/* General info */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <SectionTitle>Salon Bilgileri</SectionTitle>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Salon Adı</label>
          <input value={settings.salonName} onChange={e => setSettings(s => s ? ({...s, salonName: e.target.value}) : s)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors"/>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">WhatsApp Numarası</label>
          <input value={settings.whatsappNumber} onChange={e => setSettings(s => s ? ({...s, whatsappNumber: e.target.value}) : s)}
            placeholder="905XXXXXXXXX"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors"/>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Adres</label>
          <textarea value={settings.address} onChange={e => setSettings(s => s ? ({...s, address: e.target.value}) : s)}
            rows={2} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors resize-none"/>
        </div>
        <button onClick={handleSaveGeneral}
          className="flex items-center gap-2 px-5 py-2.5 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-colors">
          {saved ? <Check size={15}/> : null} {saved ? "Kaydedildi!" : "Kaydet"}
        </button>
      </section>

      {/* Working hours */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <SectionTitle>Çalışma Saatleri</SectionTitle>
        <div className="space-y-3">
          {[1,2,3,4,5,6,0].map(day => {
            const h = settings.workingHours[day];
            return (
              <div key={day} className={`flex items-center gap-3 ${h.closed ? "opacity-50" : ""}`}>
                <span className="w-16 text-sm font-semibold text-gray-700 shrink-0">{DAY_LABELS[day]}</span>
                <input type="time" value={h.open} disabled={h.closed}
                  onChange={e => updateHours(day, "open", e.target.value)}
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-black disabled:opacity-30"/>
                <span className="text-gray-400 text-sm">—</span>
                <input type="time" value={h.close} disabled={h.closed}
                  onChange={e => updateHours(day, "close", e.target.value)}
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-black disabled:opacity-30"/>
                <label className="flex items-center gap-1.5 ml-auto cursor-pointer">
                  <input type="checkbox" checked={h.closed} onChange={e => updateHours(day, "closed", e.target.checked)} className="w-4 h-4 accent-black"/>
                  <span className="text-xs text-gray-500">Kapalı</span>
                </label>
              </div>
            );
          })}
        </div>
        <button onClick={handleSaveGeneral}
          className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-colors">
          {saved ? <Check size={15}/> : null} Saatleri Kaydet
        </button>
      </section>

      {/* Blocked days */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <SectionTitle>Tatil / Kapalı Günler</SectionTitle>
        <div className="flex gap-2 mb-4">
          <input type="date" value={newBlock} onChange={e => setNewBlock(e.target.value)} min={todayKey()}
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors"/>
          <button onClick={addBlock}
            className="px-4 py-2.5 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 flex items-center gap-1.5">
            <Plus size={15}/> Ekle
          </button>
        </div>
        {blocked.length === 0 ? (
          <p className="text-sm text-gray-400">Kapalı gün tanımlanmamış.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {blocked.map(key => (
              <div key={key} className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full text-sm">
                <span className="text-gray-800 font-medium">{fmtDateKey(key)}</span>
                <button onClick={() => removeBlock(key)} className="text-gray-400 hover:text-red-600 transition-colors"><X size={13}/></button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PIN change */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
        <SectionTitle>PIN Değiştir</SectionTitle>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Yeni PIN</label>
          <div className="relative">
            <input type={showPin ? "text" : "password"} value={newPin} onChange={e => setNewPin(e.target.value)}
              maxLength={6} placeholder="Yeni PIN kodu"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors pr-10"/>
            <button onClick={() => setShowPin(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {showPin ? <EyeOff size={16}/> : <Eye size={16}/>}
            </button>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">PIN Tekrar</label>
          <input type="password" value={confirmPin} onChange={e => setConfirmPin(e.target.value)}
            maxLength={6} placeholder="PIN'i onaylayın"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors"/>
        </div>
        {newPin && confirmPin && newPin !== confirmPin && (
          <p className="text-xs text-red-500">PIN'ler eşleşmiyor.</p>
        )}
        <button onClick={handleSavePin} disabled={!newPin || newPin !== confirmPin}
          className="flex items-center gap-2 px-5 py-2.5 bg-black text-white text-sm font-semibold rounded-xl disabled:opacity-40 hover:bg-gray-800 transition-colors">
          <Check size={15}/> PIN Güncelle
        </button>
      </section>
    </div>
  );
}
