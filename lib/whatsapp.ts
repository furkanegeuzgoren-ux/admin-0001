/**
 * REAL-SITE — WhatsApp Bildirim Modülü (Production)
 *
 * Şu an: wa.me deep-link (müşteri tarayıcısında WhatsApp açılır).
 *
 * Meta Business API / Twilio'ya geçmek için:
 *   1. WHATSAPP_API_URL ve WHATSAPP_API_TOKEN env değişkenlerini ekle
 *   2. dispatch() içindeki window.open satırını aşağıdaki fetch ile değiştir:
 *
 *   await fetch(process.env.WHATSAPP_API_URL!, {
 *     method: "POST",
 *     headers: { Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}` },
 *     body: JSON.stringify({ to: OWNER_WHATSAPP, message }),
 *   });
 */

const OWNER_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "905418049260";

export interface BookingInfo {
  name: string; phone: string; service: string;
  date: string; time: string; note?: string;
}
export interface RescheduleInfo extends BookingInfo {
  oldDate: string; oldTime: string;
}

function dispatch(message: string): void {
  if (typeof window === "undefined") return;
  window.open(
    `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(message)}`,
    "_blank", "noopener,noreferrer"
  );
}

export function notifyNewBooking(info: BookingInfo): void {
  dispatch([
    "🗓️ *Yeni Randevu Talebi*", "",
    `👤 Ad Soyad : ${info.name}`,
    `📞 Telefon  : ${info.phone || "—"}`,
    `💇‍♀️ Hizmet   : ${info.service}`,
    `📅 Tarih    : ${info.date}`,
    `⏰ Saat     : ${info.time}`,
    info.note ? `📝 Not      : ${info.note}` : null,
    "", "Randevuyu onaylar mısınız?",
  ].filter(Boolean).join("\n"));
}

export function notifyCancellation(info: BookingInfo): void {
  dispatch([
    "❌ *Randevu İptal Edildi*", "",
    `👤 Ad Soyad : ${info.name}`,
    `📞 Telefon  : ${info.phone || "—"}`,
    `💇‍♀️ Hizmet   : ${info.service}`,
    `📅 Tarih    : ${info.date}`,
    `⏰ Saat     : ${info.time}`,
    info.note ? `📝 Not      : ${info.note}` : null,
  ].filter(Boolean).join("\n"));
}

export function notifyReschedule(info: RescheduleInfo): void {
  dispatch([
    "🔄 *Randevu Güncellendi*", "",
    `👤 Ad Soyad : ${info.name}`,
    `📞 Telefon  : ${info.phone || "—"}`,
    `💇‍♀️ Hizmet   : ${info.service}`, "",
    `📅 Eski     : ${info.oldDate} — ${info.oldTime}`,
    `📅 Yeni     : ${info.date} — ${info.time}`,
    info.note ? `📝 Not      : ${info.note}` : null,
  ].filter(Boolean).join("\n"));
}
