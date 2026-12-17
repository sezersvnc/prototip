// Türkçe sayı ve tarih biçimlendirme yardımcıları.
// Örnek çıktılar: "1.250,50 TL", "2,4 t CO₂e", "%18", "17.12.2026"

const cache = new Map<string, Intl.NumberFormat>();

function nf(min: number, max: number) {
  const key = `${min}-${max}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: min,
      maximumFractionDigits: max,
    });
    cache.set(key, f);
  }
  return f;
}

/** 1250.5 → "1.250,5" (varsayılan: ondalıksız) */
export function formatNumber(n: number, digits = 0) {
  return nf(digits, digits).format(n);
}

/** 1250.5 → "1.250,50 TL" */
export function formatTL(n: number, digits = 2) {
  return `${nf(digits, digits).format(n)} TL`;
}

/** 29765 → "29.765 €" */
export function formatEUR(n: number, digits = 0) {
  return `${nf(digits, digits).format(n)} €`;
}

/** kg cinsinden değeri ton olarak yazar: 2400 → "2,4 t CO₂e" */
export function formatTon(kg: number, digits = 1, withUnit = true) {
  const v = nf(digits, digits).format(kg / 1000);
  return withUnit ? `${v} t CO₂e` : v;
}

/** 1900 → "1.900 kg CO₂e" */
export function formatKg(kg: number, digits = 0, withUnit = true) {
  const v = nf(digits, digits).format(kg);
  return withUnit ? `${v} kg CO₂e` : v;
}

/** Yüzde (Türkçe yazımda işaret başta): 18 → "%18", 35.5 → "%35,5" */
export function formatPercent(p: number, maxDigits = 1) {
  return `%${nf(0, maxDigits).format(p)}`;
}

/** İşaretli yüzde: 1.2 → "+%1,2", -18 → "−%18" */
export function formatSignedPercent(p: number, maxDigits = 1) {
  const sign = p > 0 ? "+" : p < 0 ? "−" : "";
  return `${sign}%${nf(0, maxDigits).format(Math.abs(p))}`;
}

const MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

/** "2026-12-17" → "17.12.2026" (saat dilimi sorunlarını önlemek için elle ayrıştırılır) */
export function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}.${m}.${y}`;
}

/** "2026-12-17" → "17 Aralık 2026" */
export function formatDateLong(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

/** "2026-03" → "Mart 2026" */
export function formatMonth(ym: string) {
  const [y, m] = ym.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

/** "2026-03" → "Mart" */
export function monthName(ym: string) {
  return MONTHS[Number(ym.split("-")[1]) - 1];
}

/** ISO tarihe gün ekler: ("2026-12-17", 75) → "2027-03-02" */
export function addDays(iso: string, days: number) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}
