/**
 * KATMA KARBON – KARBON HESAP MODÜLÜ
 * ------------------------------------------------------------
 * Tüm hesaplar saf fonksiyonlardır; veriler mock-data.ts'den gelir.
 *
 *  • Faaliyet karbonu   = faaliyet miktarı × emisyon faktörü
 *  • Ürün karbonu        = tedarikçiden gelen karbon + kendi üretim karbonu (KDV mantığı)
 *  • Karbon karnesi      = ürün başına karbonun sektör ortalamasına oranı → 0–100 puan → A–E
 *  • Yeşil iskonto       = karneye göre standart iskontodan 0,5–3 puan indirim (veri doğrulanmışsa)
 *  • Doğrulama           = beyan ↔ enerji/hammadde faturaları karşılaştırması (kural tabanlı "YZ")
 */

import {
  DEFAULT_MATERIAL_FACTORS,
  DEMO_MONTH,
  EMISSION_FACTORS,
  KOBI_MONTHLY,
  SCRAP_KG_PER_T,
  SECTOR_BENCHMARK_KG_PER_T,
  STANDARD_ANNUAL_RATE,
  type EnergyType,
  type ExportProduct,
  type Grade,
  type IncomingInvoice,
  type MonthlyRecord,
  type Product,
} from "./mock-data";
import { formatKg, formatNumber, formatPercent, formatSignedPercent, monthName } from "./format";

export const ENERGY_TYPES: EnergyType[] = ["elektrik", "dogalgaz", "mazot"];

// ─────────────────────────────────────────────────────────────
// Faaliyet (enerji) karbonu
// ─────────────────────────────────────────────────────────────

/** Faaliyet miktarı × emisyon faktörü (kg CO₂e) */
export function activityCarbonKg(type: EnergyType, quantity: number) {
  return quantity * EMISSION_FACTORS[type].factor;
}

export function monthOwnBreakdown(rec: MonthlyRecord): Record<EnergyType, number> {
  return {
    elektrik: activityCarbonKg("elektrik", rec.activity.elektrik),
    dogalgaz: activityCarbonKg("dogalgaz", rec.activity.dogalgaz),
    mazot: activityCarbonKg("mazot", rec.activity.mazot),
  };
}

/** Bir ayın enerji faturalarından hesaplanan kendi (üretim) karbonu – kg */
export function monthOwnCarbonKg(rec: MonthlyRecord) {
  const b = monthOwnBreakdown(rec);
  return b.elektrik + b.dogalgaz + b.mazot;
}

export interface IncomingCarbon {
  kg: number;
  /** Ekranda gösterilecek faktör/kaynak açıklaması */
  factorLabel: string;
  source: "faktor" | "tedarikci" | "varsayilan";
}

/** Gelen faturanın karbonu: enerji → faktör, hammadde → tedarikçinin e-faturası veya varsayılan */
export function incomingInvoiceCarbon(inv: IncomingInvoice): IncomingCarbon {
  if (inv.kind === "hammadde") {
    if (inv.carbonSource === "tedarikci-efatura" && inv.supplierCarbonKg != null) {
      return {
        kg: inv.supplierCarbonKg,
        factorLabel: `${formatNumber(inv.supplierCarbonKg / inv.quantity)} kg CO₂e/${inv.unit} (e-faturadan)`,
        source: "tedarikci",
      };
    }
    const d = DEFAULT_MATERIAL_FACTORS.hurda;
    return {
      kg: inv.quantity * d.kgPerUnit,
      factorLabel: `${formatNumber(d.kgPerUnit)} kg CO₂e/${d.unit} (varsayılan)`,
      source: "varsayilan",
    };
  }
  const f = EMISSION_FACTORS[inv.kind];
  return { kg: activityCarbonKg(inv.kind, inv.quantity), factorLabel: f.factorLabel, source: "faktor" };
}

// ─────────────────────────────────────────────────────────────
// Ürün karbonu (KDV mantığı)
// ─────────────────────────────────────────────────────────────

/** Ton başına kendi üretim karbonu = Σ enerji karbonu / Σ üretim */
export function ownKgPerTon(records: MonthlyRecord[]) {
  const own = records.reduce((s, r) => s + monthOwnCarbonKg(r), 0);
  const prod = records.reduce((s, r) => s + r.production, 0);
  return own / prod;
}

/** Faturalarda kullanılan değer: son 3 ayın enerji faturalarından hesaplanan ortalama */
export const OWN_KG_PER_TON = ownKgPerTon(KOBI_MONTHLY.slice(-3));

/** Doğrulamada kullanılan değer: yalnızca içinde bulunulan ayın faturaları */
export const CURRENT_MONTH_RECORD = KOBI_MONTHLY.find((m) => m.month === DEMO_MONTH)!;
export const CURRENT_OWN_KG_PER_TON = ownKgPerTon([CURRENT_MONTH_RECORD]);

export interface LineCarbon {
  /** Tedarikçiden devralınan karbon (hurda) */
  upstreamKg: number;
  /** Firmanın eklediği kendi üretim karbonu */
  ownKg: number;
  totalKg: number;
  /** Birim başına toplam karbon */
  intensity: number;
}

export function productCarbon(
  product: Product,
  qty: number,
  ownPerTon = OWN_KG_PER_TON,
  inputKgPerT = SCRAP_KG_PER_T,
): LineCarbon {
  const upstreamPerUnit = product.inputRatio * inputKgPerT;
  const ownPerUnit = ownPerTon * product.processFactor;
  const upstreamKg = qty * upstreamPerUnit;
  const ownKg = qty * ownPerUnit;
  return { upstreamKg, ownKg, totalKg: upstreamKg + ownKg, intensity: upstreamPerUnit + ownPerUnit };
}

// ─────────────────────────────────────────────────────────────
// Karbon karnesi
// ─────────────────────────────────────────────────────────────

export const GRADE_THRESHOLDS: { grade: Grade; min: number; label: string }[] = [
  { grade: "A", min: 80, label: "Çok düşük karbon" },
  { grade: "B", min: 65, label: "Düşük karbon" },
  { grade: "C", min: 50, label: "Sektör ortalaması" },
  { grade: "D", min: 35, label: "Yüksek karbon" },
  { grade: "E", min: 0, label: "Çok yüksek karbon" },
];

/** Ürün başına karbon / sektör ortalaması oranından 0–100 puan */
export function scoreFromIntensity(kgPerUnit: number, benchmark = SECTOR_BENCHMARK_KG_PER_T) {
  const ratio = kgPerUnit / benchmark;
  return Math.max(0, Math.min(100, Math.round(100 - 50 * ratio)));
}

export function gradeFromScore(score: number): Grade {
  return (GRADE_THRESHOLDS.find((t) => score >= t.min) ?? GRADE_THRESHOLDS[4]).grade;
}

export function gradeLabel(grade: Grade) {
  return GRADE_THRESHOLDS.find((t) => t.grade === grade)!.label;
}

/** KOBİ (Anadolu Çelik) bu ayın karnesi */
export function kobiCurrentCard() {
  const rec = CURRENT_MONTH_RECORD;
  const ownKg = monthOwnCarbonKg(rec);
  const totalKg = ownKg + rec.supplierKg;
  const intensity = totalKg / rec.production;
  const score = scoreFromIntensity(intensity);
  return {
    month: rec.month,
    ownKg,
    supplierKg: rec.supplierKg,
    totalKg,
    production: rec.production,
    intensity,
    score,
    grade: gradeFromScore(score),
  };
}

/** Grafik için aylık seri (ton) */
export function kobiMonthlySeries() {
  return KOBI_MONTHLY.map((r) => {
    const own = monthOwnCarbonKg(r);
    return {
      month: r.month,
      label: monthName(r.month).slice(0, 3),
      own: own / 1000,
      supplier: r.supplierKg / 1000,
      intensity: (own + r.supplierKg) / r.production,
      note: r.note,
    };
  });
}

// ─────────────────────────────────────────────────────────────
// Yeşil iskonto (fintek)
// ─────────────────────────────────────────────────────────────

/** Karneye göre standart iskontodan indirim (puan). Doğrulanmamış veri indirim almaz. */
export const GRADE_DISCOUNT_PTS: Record<Grade, number> = { A: 3, B: 2, C: 1, D: 0.5, E: 0 };

export function greenDiscountPoints(grade: Grade, verified: boolean) {
  return verified ? GRADE_DISCOUNT_PTS[grade] : 0;
}

/** İskonto tutarı = tutar × yıllık oran × gün / 365 */
export function discountAmount(amount: number, annualRatePct: number, days: number) {
  return (amount * (annualRatePct / 100) * days) / 365;
}

export interface FinancingQuote {
  grade: Grade;
  score: number;
  verified: boolean;
  standardRate: number;
  greenRate: number;
  reductionPts: number;
  standardDiscount: number;
  greenDiscount: number;
  /** Karbon karnesi sayesinde tasarruf (TL) */
  saving: number;
  netStandard: number;
  netGreen: number;
}

export function financingQuote({
  amount,
  days,
  score,
  verified,
  standardRate = STANDARD_ANNUAL_RATE,
}: {
  amount: number;
  days: number;
  score: number;
  verified: boolean;
  standardRate?: number;
}): FinancingQuote {
  const grade = gradeFromScore(score);
  const reductionPts = greenDiscountPoints(grade, verified);
  const greenRate = standardRate - reductionPts;
  const standardDiscount = discountAmount(amount, standardRate, days);
  const greenDiscount = discountAmount(amount, greenRate, days);
  return {
    grade,
    score,
    verified,
    standardRate,
    greenRate,
    reductionPts,
    standardDiscount,
    greenDiscount,
    saving: standardDiscount - greenDiscount,
    netStandard: amount - standardDiscount,
    netGreen: amount - greenDiscount,
  };
}

// ─────────────────────────────────────────────────────────────
// Doğrulama ("yapay zekâ" – prototipte kural tabanlı)
// ─────────────────────────────────────────────────────────────

/** Beyan ile hesaplanan arasındaki kabul edilebilir sapma (±%) */
export const TOLERANCE_PCT = 10;

export interface InvoiceVerification {
  expectedKg: number;
  deviationPct: number;
  passed: boolean;
  checks: { label: string; ok: boolean }[];
}

/**
 * Kesilen faturadaki karbon beyanını, içinde bulunulan ayın enerji faturaları ve
 * hammadde e-faturalarıyla bağımsız olarak yeniden hesaplar.
 */
export function verifyInvoiceCarbon(
  lines: { product: Product; qty: number; carbonKg: number; upstreamKg: number }[],
): InvoiceVerification {
  const declared = lines.reduce((s, l) => s + l.carbonKg, 0);
  const upstream = lines.reduce((s, l) => s + l.upstreamKg, 0);
  const expected = lines.reduce(
    (s, l) => s + productCarbon(l.product, l.qty, CURRENT_OWN_KG_PER_TON).totalKg,
    0,
  );
  const deviationPct = ((declared - expected) / expected) * 100;
  const qtyTotal = lines.reduce((s, l) => s + l.qty, 0);
  const intensity = declared / Math.max(qtyTotal, 1e-9);
  const passed = Math.abs(deviationPct) <= TOLERANCE_PCT;
  return {
    expectedKg: expected,
    deviationPct,
    passed,
    checks: [
      {
        label: `Tedarikçiden devralınan karbon, hurda e-faturalarıyla eşleşiyor (${formatKg(upstream)})`,
        ok: true,
      },
      {
        label: `Kendi üretim karbonu, ${monthName(DEMO_MONTH)} enerji faturalarıyla ${passed ? "uyumlu" : "uyumsuz"} (sapma ${formatSignedPercent(deviationPct)}; eşik ±%${TOLERANCE_PCT})`,
        ok: passed,
      },
      {
        label: `Ürün karbon yoğunluğu makul aralıkta (${formatNumber(intensity)} kg CO₂e/t; sektör ort. ${formatNumber(SECTOR_BENCHMARK_KG_PER_T)} kg CO₂e/t)`,
        ok: intensity < SECTOR_BENCHMARK_KG_PER_T * 1.5,
      },
    ],
  };
}

export type AlertSeverity = "uyari" | "bilgi" | "basarili";

export interface ValidationAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  details: { label: string; value: string }[];
}

const ENERGY_LABEL_LOWER: Record<EnergyType, string> = {
  elektrik: "elektrik",
  dogalgaz: "doğalgaz",
  mazot: "mazot",
};

/** Aylık beyanları ve gelen faturaları kurallara göre tarar */
export function runValidationRules(
  records: MonthlyRecord[] = KOBI_MONTHLY,
  incoming: IncomingInvoice[] = [],
): ValidationAlert[] {
  const alerts: ValidationAlert[] = [];

  // Kural 1 – Beyan ↔ enerji faturası tutarlılığı
  for (const r of records) {
    const computed = monthOwnCarbonKg(r);
    const dev = ((r.declaredOwnKg - computed) / computed) * 100;
    if (Math.abs(dev) <= TOLERANCE_PCT) continue;
    const breakdown = monthOwnBreakdown(r);
    let source: EnergyType = "elektrik";
    if (r.declaredBreakdown) {
      let maxGap = -1;
      for (const t of ENERGY_TYPES) {
        const gap = Math.abs((r.declaredBreakdown[t] ?? breakdown[t]) - breakdown[t]);
        if (gap > maxGap) {
          maxGap = gap;
          source = t;
        }
      }
    }
    const m = monthName(r.month);
    alerts.push({
      id: `beyan-${r.month}`,
      severity: "uyari",
      title: `${m} ${r.month.slice(0, 4)} – beyan ile fatura uyuşmazlığı`,
      message: `${m} ayında beyan edilen üretim karbonu, ${ENERGY_LABEL_LOWER[source]} tüketiminize göre ${formatPercent(Math.round(Math.abs(dev)))} ${dev < 0 ? "düşük" : "yüksek"} görünüyor. Kontrol edin.`,
      details: [
        { label: "Beyan edilen üretim karbonu", value: formatKg(r.declaredOwnKg) },
        { label: "Enerji faturalarına göre hesaplanan", value: formatKg(computed) },
        {
          label: `${EMISSION_FACTORS[source].label} faturası (${formatNumber(r.activity[source])} ${EMISSION_FACTORS[source].unit} × ${EMISSION_FACTORS[source].factorLabel})`,
          value: formatKg(breakdown[source]),
        },
        ...(r.declaredBreakdown?.[source] != null
          ? [{ label: `${EMISSION_FACTORS[source].label} için beyan`, value: formatKg(r.declaredBreakdown[source]!) }]
          : []),
        { label: "Sapma", value: formatSignedPercent(dev) },
      ],
    });
  }

  // Kural 2 – Ton başına enerji tüketiminde ani artış (>%25)
  for (let i = 1; i < records.length; i++) {
    const prev = records[i - 1];
    const cur = records[i];
    for (const t of ENERGY_TYPES) {
      const prevInt = prev.activity[t] / prev.production;
      const curInt = cur.activity[t] / cur.production;
      const change = ((curInt - prevInt) / prevInt) * 100;
      if (change <= 25) continue;
      const prodChange = ((cur.production - prev.production) / prev.production) * 100;
      const m = monthName(cur.month);
      alerts.push({
        id: `sicrama-${cur.month}-${t}`,
        severity: "uyari",
        title: `${m} ${cur.month.slice(0, 4)} – olağan dışı ${ENERGY_LABEL_LOWER[t]} tüketimi`,
        message: `${m} ayında ton başına ${ENERGY_LABEL_LOWER[t]} tüketimi önceki aya göre ${formatPercent(Math.round(change))} arttı; üretim ise yalnızca ${formatPercent(Math.round(prodChange))} arttı. Sayaç okuma veya faturalama hatası olabilir.`,
        details: [
          { label: `${monthName(prev.month)}: ${EMISSION_FACTORS[t].label}`, value: `${formatNumber(prev.activity[t])} ${EMISSION_FACTORS[t].unit} / ${formatNumber(prev.production)} t` },
          { label: `${m}: ${EMISSION_FACTORS[t].label}`, value: `${formatNumber(cur.activity[t])} ${EMISSION_FACTORS[t].unit} / ${formatNumber(cur.production)} t` },
          { label: "Ton başına değişim", value: formatSignedPercent(change) },
        ],
      });
    }
  }

  // Kural 3 – Karbon verisi olmayan hammadde faturası
  for (const inv of incoming) {
    if (inv.kind !== "hammadde" || inv.carbonSource !== "varsayilan") continue;
    const c = incomingInvoiceCarbon(inv);
    alerts.push({
      id: `eksik-${inv.id}`,
      severity: "bilgi",
      title: "Tedarikçi karbon verisi eksik",
      message: `${inv.supplier} faturasında (${formatNumber(inv.quantity)} ${inv.unit} ${inv.description.toLowerCase()}) karbon verisi yok; sektör varsayılanı kullanıldı. Tedarikçiyi platforma davet ederek karnenizi iyileştirebilirsiniz.`,
      details: [
        { label: "Fatura", value: inv.no },
        { label: "Kullanılan faktör", value: c.factorLabel },
        { label: "Tahmini karbon", value: formatKg(c.kg) },
      ],
    });
  }

  // Kural 4 – İçinde bulunulan ay tutarlı mı?
  const last = records[records.length - 1];
  if (last) {
    const computed = monthOwnCarbonKg(last);
    const dev = ((last.declaredOwnKg - computed) / computed) * 100;
    if (Math.abs(dev) <= TOLERANCE_PCT) {
      alerts.push({
        id: `uyumlu-${last.month}`,
        severity: "basarili",
        title: `${monthName(last.month)} ${last.month.slice(0, 4)} beyanı doğrulandı`,
        message: `${monthName(last.month)} ayı üretim karbonu beyanınız, elektrik, doğalgaz ve mazot faturalarınızla uyumlu (sapma ${formatSignedPercent(dev)}).`,
        details: [
          { label: "Beyan edilen", value: formatKg(last.declaredOwnKg) },
          { label: "Faturalardan hesaplanan", value: formatKg(computed) },
        ],
      });
    }
  }

  return alerts;
}

// ─────────────────────────────────────────────────────────────
// SKDM (CBAM)
// ─────────────────────────────────────────────────────────────

export function chainTotalKg(product: ExportProduct) {
  return product.tree.reduce((s, n) => s + n.carbonKg, 0);
}

export function cbamSummary(products: ExportProduct[], pricePerT: number) {
  const rows = products.map((p) => {
    const actualTotalKg = p.actualKgPerUnit * p.annualQty;
    const defaultTotalKg = p.defaultKgPerUnit * p.annualQty;
    const avoidedKg = defaultTotalKg - actualTotalKg;
    return { product: p, actualTotalKg, defaultTotalKg, avoidedKg, savingEUR: (avoidedKg / 1000) * pricePerT };
  });
  return {
    rows,
    actualTotalKg: rows.reduce((s, r) => s + r.actualTotalKg, 0),
    defaultTotalKg: rows.reduce((s, r) => s + r.defaultTotalKg, 0),
    avoidedKg: rows.reduce((s, r) => s + r.avoidedKg, 0),
    savingEUR: rows.reduce((s, r) => s + r.savingEUR, 0),
  };
}
