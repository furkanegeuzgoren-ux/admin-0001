export interface Service {
  id: string;
  name: string;
  price: string;
  duration: number; // minutes
  active: boolean;
}

const KEY = "zk_services";

const DEFAULTS: Service[] = [
  { id: "1", name: "Saç Kesimi",            price: "150",  duration: 30,  active: true },
  { id: "2", name: "Saç Kesimi & Fön",      price: "220",  duration: 60,  active: true },
  { id: "3", name: "Saç Boyama",            price: "400",  duration: 90,  active: true },
  { id: "4", name: "Röfle / Balayage",      price: "550",  duration: 120, active: true },
  { id: "5", name: "Keratin Düzleştirme",   price: "700",  duration: 120, active: true },
  { id: "6", name: "Fön & Şekillendirme",   price: "150",  duration: 45,  active: true },
  { id: "7", name: "Gelin / Özel Gün Saçı", price: "1200", duration: 180, active: true },
  { id: "8", name: "Saç Bakım Maskesi",     price: "200",  duration: 30,  active: true },
];

export function getServices(): Service[] {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const stored = localStorage.getItem(KEY);
    return stored ? JSON.parse(stored) : DEFAULTS;
  } catch { return DEFAULTS; }
}

export function saveServices(services: Service[]): void {
  localStorage.setItem(KEY, JSON.stringify(services));
}

export function createService(data: Omit<Service, "id">): Service {
  const service: Service = { ...data, id: crypto.randomUUID() };
  saveServices([...getServices(), service]);
  return service;
}

export function updateService(id: string, data: Partial<Omit<Service, "id">>): void {
  saveServices(getServices().map((s) => (s.id === id ? { ...s, ...data } : s)));
}

export function deleteService(id: string): void {
  saveServices(getServices().filter((s) => s.id !== id));
}
