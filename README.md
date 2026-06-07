# Ziya Koç Coiffure — Admin Paneli

Kuaför yönetim paneli: randevular, takvim, hizmetler, müşteriler ve ayarlar.

## Giriş

URL: http://localhost:3000/admin  
Varsayılan PIN: **1234**  
PIN'i → Admin → Ayarlar sayfasından değiştir.

## Sayfalar

| URL | İçerik |
|---|---|
| `/admin/dashboard` | Günlük özet, bugünkü program |
| `/admin/randevular` | Tüm randevular — filtre, arama, sil |
| `/admin/takvim` | Haftalık Google Calendar tarzı takvim |
| `/admin/hizmetler` | Hizmet ekle / düzenle / sil |
| `/admin/musteriler` | Müşteri listesi ve randevu geçmişi |
| `/admin/ayarlar` | Çalışma saatleri, tatil günleri, PIN |

## Hızlı Başlangıç

```bash
npm install
cp .env.example .env.local   # WhatsApp numarasını .env.local'a gir
npm run dev
```

→ http://localhost:3000 (otomatik `/admin/dashboard`'a yönlenir)

## Ortam Değişkenleri

```bash
NEXT_PUBLIC_WHATSAPP_NUMBER=905418049260   # zorunlu
```

## Production Build

```bash
npm run build
npm start
```

## Vercel'e Deploy

1. GitHub'a push yap
2. https://vercel.com/new → repo'yu seç
3. Environment Variables → `NEXT_PUBLIC_WHATSAPP_NUMBER` ekle
4. Deploy

> Admin paneli halka açık URL'de yayınlanmaz, ayrı bir subdomain/path kullan.
> Örn: `admin.ziyakoc.com` veya `ziyakoc.com/admin`

## Klasör Yapısı

```
ADMIN-PANEL/
├── app/
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # / → /admin/dashboard yönlendirme
│   ├── globals.css
│   └── admin/
│       ├── layout.tsx       # AdminShell wrapper
│       ├── page.tsx         # /admin → /admin/dashboard
│       ├── dashboard/
│       ├── randevular/
│       ├── takvim/
│       ├── hizmetler/
│       ├── musteriler/
│       └── ayarlar/
├── components/
│   └── admin/
│       └── AdminShell.tsx   # PIN girişi + sidebar
├── lib/
│   ├── whatsapp.ts          # wa.me bildirimleri
│   ├── bookingStore.ts      # Randevu CRUD (localStorage)
│   ├── serviceStore.ts      # Hizmet CRUD
│   └── settingsStore.ts     # Ayarlar
└── public/logo.png
```

> Veriler localStorage'da tutulur — CUSTOMER-SITE ile aynı tarayıcıda
> çalıştırılırsa aynı verileri görür (aynı localStorage key'leri).
