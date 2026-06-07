"use client";

import { useState, useEffect, createContext, useContext } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Calendar, CalendarDays, Scissors,
  Users, Settings, LogOut, Menu, X, MessageCircle,
} from "lucide-react";
import { verifyPin } from "@/lib/settingsStore";

// ─── Auth context ───────────────────────────────────────────────
const AuthCtx = createContext(false);
export const useAdminAuth = () => useContext(AuthCtx);

const SESSION_KEY = "zk_admin_authed";

const NAV = [
  { href: "/admin/dashboard",  label: "Dashboard",   icon: LayoutDashboard },
  { href: "/admin/randevular", label: "Randevular",  icon: Calendar        },
  { href: "/admin/takvim",     label: "Takvim",      icon: CalendarDays    },
  { href: "/admin/hizmetler",  label: "Hizmetler",   icon: Scissors        },
  { href: "/admin/musteriler", label: "Müşteriler",  icon: Users           },
  { href: "/admin/ayarlar",    label: "Ayarlar",     icon: Settings        },
];

// ─── Login screen ────────────────────────────────────────────────
function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [pin, setPin]       = useState("");
  const [error, setError]   = useState(false);
  const [shake, setShake]   = useState(false);

  const submit = () => {
    if (verifyPin(pin)) {
      sessionStorage.setItem(SESSION_KEY, "1");
      onSuccess();
    } else {
      setError(true);
      setShake(true);
      setPin("");
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className={`bg-[#111] border border-white/10 rounded-3xl p-10 w-full max-w-sm shadow-2xl ${shake ? "animate-[shake_0.4s_ease]" : ""}`}>
        <div className="flex justify-center mb-8">
          <Image src="/logo.png" alt="Ziya Koç Coiffure" width={240} height={80} className="h-16 w-auto" style={{ filter: "invert(1)" }} />
        </div>
        <h1 className="text-white text-xl font-bold text-center mb-1">Admin Girişi</h1>
        <p className="text-gray-500 text-sm text-center mb-8">PIN kodunuzu girin</p>

        <div className="space-y-4">
          <input
            type="password"
            value={pin}
            onChange={(e) => { setPin(e.target.value); setError(false); }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="• • • •"
            maxLength={6}
            autoFocus
            className={`w-full bg-white/5 border rounded-xl px-4 py-3.5 text-white text-center text-2xl tracking-widest placeholder:text-gray-600 focus:outline-none transition-colors ${error ? "border-red-500/60" : "border-white/10 focus:border-white/30"}`}
          />
          {error && <p className="text-red-400 text-xs text-center">Hatalı PIN. Tekrar deneyin.</p>}
          <button
            onClick={submit}
            className="w-full py-3.5 bg-white text-black font-bold rounded-xl hover:bg-gray-100 transition-colors"
          >
            Giriş Yap
          </button>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-8px)}
          40%{transform:translateX(8px)}
          60%{transform:translateX(-5px)}
          80%{transform:translateX(5px)}
        }
      `}</style>
    </div>
  );
}

// ─── Sidebar nav item ────────────────────────────────────────────
function NavItem({ href, label, Icon, onClick }: { href: string; label: string; Icon: React.ElementType; onClick?: () => void }) {
  const pathname = usePathname();
  const active = pathname.startsWith(href);
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
        active ? "bg-white text-black" : "text-gray-400 hover:text-white hover:bg-white/8"
      }`}
    >
      <Icon size={18} strokeWidth={active ? 2.5 : 2} />
      {label}
    </Link>
  );
}

// ─── Main shell ──────────────────────────────────────────────────
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed]     = useState(false);
  const [checked, setChecked]   = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") setAuthed(true);
    setChecked(true);
  }, []);

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  };

  if (!checked) return null;
  if (!authed) return <LoginScreen onSuccess={() => setAuthed(true)} />;

  return (
    <AuthCtx.Provider value={true}>
      <div className="flex h-screen bg-[#f5f5f5] overflow-hidden">

        {/* ── Desktop Sidebar ───────────────────────────── */}
        <aside className="hidden lg:flex flex-col w-60 bg-[#111] shrink-0">
          {/* Logo */}
          <div className="px-5 py-5 border-b border-white/8">
            <Link href="/admin/dashboard">
              <Image src="/logo.png" alt="Ziya Koç Coiffure" width={160} height={50} className="h-10 w-auto" style={{ filter: "invert(1)" }} />
            </Link>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
            {NAV.map(({ href, label, icon: Icon }) => (
              <NavItem key={href} href={href} label={label} Icon={Icon} />
            ))}
          </nav>

          {/* Bottom */}
          <div className="px-3 py-4 border-t border-white/8 space-y-1">
            <a
              href="https://wa.me/905418049260"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/8 transition-all"
            >
              <MessageCircle size={18} />
              WhatsApp
            </a>
            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut size={18} />
              Çıkış Yap
            </button>
          </div>
        </aside>

        {/* ── Mobile Overlay Sidebar ──────────────────── */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-40">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
            <aside className="absolute left-0 top-0 h-full w-72 bg-[#111] flex flex-col z-50">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
                <Image src="/logo.png" alt="Ziya Koç Coiffure" width={140} height={45} className="h-8 w-auto" style={{ filter: "invert(1)" }} />
                <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={22} />
                </button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {NAV.map(({ href, label, icon: Icon }) => (
                  <NavItem key={href} href={href} label={label} Icon={Icon} onClick={() => setSidebarOpen(false)} />
                ))}
              </nav>
              <div className="px-3 py-4 border-t border-white/8">
                <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-400">
                  <LogOut size={18} /> Çıkış Yap
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* ── Main area ───────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Mobile topbar */}
          <header className="lg:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-gray-200 shrink-0">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-700 p-1">
              <Menu size={22} />
            </button>
            <Image src="/logo.png" alt="Ziya Koç Coiffure" width={120} height={40} className="h-7 w-auto" />
            <div className="w-8" />
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </AuthCtx.Provider>
  );
}
