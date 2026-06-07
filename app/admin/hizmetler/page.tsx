"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Check, X, ToggleLeft, ToggleRight } from "lucide-react";
import { getServices, createService, updateService, deleteService, type Service } from "@/lib/serviceStore";

const EMPTY: Omit<Service,"id"> = { name: "", price: "", duration: 30, active: true };

function ServiceRow({ service, onEdit, onDelete, onToggle }: {
  service: Service;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <tr className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${!service.active ? "opacity-50" : ""}`}>
      <td className="px-5 py-4">
        <span className="font-semibold text-sm text-gray-900">{service.name}</span>
      </td>
      <td className="px-5 py-4 text-sm text-gray-700 font-semibold">{service.price} ₺</td>
      <td className="px-5 py-4 text-sm text-gray-500">{service.duration} dk</td>
      <td className="px-5 py-4">
        <button onClick={onToggle} className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${service.active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
          {service.active ? <ToggleRight size={14}/> : <ToggleLeft size={14}/>}
          {service.active ? "Aktif" : "Pasif"}
        </button>
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center gap-1 justify-end">
          <button onClick={onEdit} className="p-1.5 text-gray-400 hover:text-black rounded-lg hover:bg-gray-100 transition-colors"><Pencil size={15}/></button>
          <button onClick={onDelete} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={15}/></button>
        </div>
      </td>
    </tr>
  );
}

export default function HizmetlerPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [editing, setEditing]   = useState<Service | null>(null);
  const [adding, setAdding]     = useState(false);
  const [form, setForm]         = useState(EMPTY);

  const refresh = () => setServices(getServices());
  useEffect(() => { refresh(); }, []);

  const startAdd  = () => { setForm(EMPTY); setAdding(true); setEditing(null); };
  const startEdit = (s: Service) => { setForm({ name: s.name, price: s.price, duration: s.duration, active: s.active }); setEditing(s); setAdding(false); };
  const cancel    = () => { setAdding(false); setEditing(null); };

  const save = () => {
    if (!form.name.trim() || !form.price) return;
    if (editing) {
      updateService(editing.id, form);
    } else {
      createService(form);
    }
    refresh(); cancel();
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hizmetler</h1>
          <p className="text-sm text-gray-500 mt-0.5">{services.filter(s=>s.active).length} aktif hizmet</p>
        </div>
        <button onClick={startAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-colors">
          <Plus size={16}/> Hizmet Ekle
        </button>
      </div>

      {/* Add / Edit form */}
      {(adding || editing) && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-5">{editing ? "Hizmeti Düzenle" : "Yeni Hizmet"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div className="sm:col-span-1">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Hizmet Adı *</label>
              <input value={form.name} onChange={e => setForm(f=>({...f, name: e.target.value}))}
                placeholder="Örn: Saç Kesimi"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Fiyat (₺) *</label>
              <input value={form.price} onChange={e => setForm(f=>({...f, price: e.target.value}))} type="number" min="0"
                placeholder="150"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors" />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">Süre (dk)</label>
              <select value={form.duration} onChange={e => setForm(f=>({...f, duration: parseInt(e.target.value)}))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black transition-colors">
                {[15,30,45,60,90,120,150,180].map(d => <option key={d} value={d}>{d} dk</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={cancel} className="px-4 py-2.5 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 flex items-center gap-1.5"><X size={15}/>İptal</button>
            <button onClick={save} disabled={!form.name.trim() || !form.price}
              className="px-5 py-2.5 bg-black text-white text-sm font-semibold rounded-xl disabled:opacity-40 hover:bg-gray-800 flex items-center gap-1.5"><Check size={15}/>Kaydet</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider">
              <th className="px-5 py-3.5 text-left font-semibold">Hizmet</th>
              <th className="px-5 py-3.5 text-left font-semibold">Fiyat</th>
              <th className="px-5 py-3.5 text-left font-semibold">Süre</th>
              <th className="px-5 py-3.5 text-left font-semibold">Durum</th>
              <th className="px-5 py-3.5 text-right font-semibold">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {services.map(s => (
              <ServiceRow key={s.id} service={s}
                onEdit={() => startEdit(s)}
                onDelete={() => { deleteService(s.id); refresh(); }}
                onToggle={() => { updateService(s.id, { active: !s.active }); refresh(); }}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
