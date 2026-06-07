export interface WorkingDay {
  open: string;   // "09:00"
  close: string;  // "19:00"
  closed: boolean;
}

export interface Settings {
  pin: string;
  whatsappNumber: string;
  salonName: string;
  address: string;
  workingHours: Record<number, WorkingDay>; // 0=Sun, 1=Mon, ..., 6=Sat
}

const KEY = "zk_settings";

const DEFAULTS: Settings = {
  pin: "1234",
  whatsappNumber: "905418049260",
  salonName: "Ziya Koç Coiffure",
  address: "Çaybaşı, Ali Çetinkaya Cd. Taşlı Apt D:106/A, 07100 Muratpaşa/Antalya",
  workingHours: {
    0: { open: "09:00", close: "18:00", closed: true  }, // Sun
    1: { open: "09:00", close: "19:00", closed: false }, // Mon
    2: { open: "09:00", close: "19:00", closed: false }, // Tue
    3: { open: "09:00", close: "19:00", closed: false }, // Wed
    4: { open: "09:00", close: "19:00", closed: false }, // Thu
    5: { open: "09:00", close: "19:00", closed: false }, // Fri
    6: { open: "09:00", close: "18:00", closed: false }, // Sat
  },
};

export function getSettings(): Settings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const stored = localStorage.getItem(KEY);
    if (!stored) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(stored) };
  } catch { return DEFAULTS; }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(KEY, JSON.stringify(settings));
}

export function verifyPin(pin: string): boolean {
  return getSettings().pin === pin;
}
