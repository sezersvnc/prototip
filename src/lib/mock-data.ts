/**
 * KATMA KARBON – TÜM SAHTE (MOCK) VERİLER
 * ------------------------------------------------------------
 * Bu dosyadaki firmalar, faturalar, ürünler ve emisyon faktörleri
 * tamamen kurgusaldır ve yalnızca prototip gösterimi içindir.
 * Gerçek bir kurum, kişi veya resmi veri kaynağını temsil etmez.
 *
 * Demo zinciri (ürün başına karbon birikimi):
 *   Demir Hurda Ltd. (0,3 t) → Anadolu Çelik Profil A.Ş. (+1,6 t = 1,9 t)
 *   → Ege Makine A.Ş. (+0,5 t = 2,4 t) → Müller Maschinen GmbH (AB'li alıcı)
 */

// ─────────────────────────────────────────────────────────────
// Genel
// ─────────────────────────────────────────────────────────────

/** Prototipteki "bugün". Tüm veriler bu tarihe göre kurgulanmıştır. */
export const DEMO_TODAY = "2026-12-17";
export const DEMO_MONTH = "2026-12";

export type Role = "kobi" | "ihracatci" | "banka";
export type Grade = "A" | "B" | "C" | "D" | "E";
export type DataStatus = "dogrulanmis" | "beklemede" | "veri-yok";
export type EnergyType = "elektrik" | "dogalgaz" | "mazot";

// ─────────────────────────────────────────────────────────────
// Firmalar (tamamı kurgusal)
// ─────────────────────────────────────────────────────────────

export interface Company {
  id: string;
  name: string;
  shortName: string;
  city: string;
  sector: string;
  /** Kurgusal vergi kimlik numarası */
  vkn: string;
}

export const COMPANIES = {
  demirHurda: {
    id: "demir-hurda",
    name: "Demir Hurda Ltd.",
    shortName: "Demir Hurda",
    city: "Kocaeli",
    sector: "Hurda toplama ve geri dönüşüm",
    vkn: "9990000011",
  },
  anadoluCelik: {
    id: "anadolu-celik",
    name: "Anadolu Çelik Profil A.Ş.",
    shortName: "Anadolu Çelik",
    city: "Kocaeli",
    sector: "Çelik profil üretimi",
    vkn: "9990000022",
  },
  egeMakine: {
    id: "ege-makine",
    name: "Ege Makine A.Ş.",
    shortName: "Ege Makine",
    city: "Manisa",
    sector: "Takım tezgâhı ve makine üretimi",
    vkn: "9990000033",
  },
  ornekBank: {
    id: "ornek-bank",
    name: "Örnek Bank",
    shortName: "Örnek Bank",
    city: "İstanbul",
    sector: "Bankacılık – ticari finansman",
    vkn: "9990000044",
  },
  muller: {
    id: "muller",
    name: "Müller Maschinen GmbH",
    shortName: "Müller Maschinen",
    city: "Stuttgart, Almanya",
    sector: "Makine ithalatı ve dağıtımı (AB)",
    vkn: "DE-000000000",
  },
} satisfies Record<string, Company>;

export const ROLE_INFO: Record<
  Role,
  { label: string; description: string; company: Company; home: string; demoUser: string }
> = {
  kobi: {
    label: "KOBİ / Tedarikçi",
    description:
      "Gelen faturalardan karbonunu hesapla, karbonlu e-fatura kes, yeşil iskontoyla erken ödeme al.",
    company: COMPANIES.anadoluCelik,
    home: "/kobi",
    demoUser: "demo@anadolucelik.example",
  },
  ihracatci: {
    label: "Büyük şirket / İhracatçı",
    description:
      "Tedarikçi ağının karbonunu izle, Kapsam 3'ü gerçek veriyle hesapla, SKDM raporunu tek tıkla al.",
    company: COMPANIES.egeMakine,
    home: "/ihracatci",
    demoUser: "demo@egemakine.example",
  },
  banka: {
    label: "Banka",
    description:
      "Karbon karnesi doğrulanmış faturaları indirimli iskontoyla finanse et, yeşil portföyünü izle.",
    company: COMPANIES.ornekBank,
    home: "/banka",
    demoUser: "demo@ornekbank.example",
  },
};

// ─────────────────────────────────────────────────────────────
// Emisyon faktörleri (DEMO DEĞERLERİ – resmi kaynak değildir)
// ─────────────────────────────────────────────────────────────

export const EMISSION_FACTORS: Record<
  EnergyType,
  { label: string; unit: string; factor: number; factorLabel: string }
> = {
  elektrik: { label: "Elektrik", unit: "kWh", factor: 0.44, factorLabel: "0,44 kg CO₂e/kWh" },
  dogalgaz: { label: "Doğalgaz", unit: "m³", factor: 2.0, factorLabel: "2,0 kg CO₂e/m³" },
  mazot: { label: "Mazot", unit: "litre", factor: 2.7, factorLabel: "2,7 kg CO₂e/litre" },
};

/** Tedarikçisi karbon verisi göndermeyen hammadde için sektör varsayılanı (demo) */
export const DEFAULT_MATERIAL_FACTORS = {
  hurda: { label: "Hurda (sektör varsayılanı)", unit: "t", kgPerUnit: 80 },
};

/** Çelik profil sektör ortalaması – karbon karnesi kıyas değeri (demo) */
export const SECTOR_BENCHMARK_KG_PER_T = 1400;

/** Demir Hurda Ltd.'nin e-faturasında beyan ettiği hurda karbon yoğunluğu */
export const SCRAP_KG_PER_T = 50;

// ─────────────────────────────────────────────────────────────
// KOBİ: Anadolu Çelik Profil A.Ş.
// ─────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  unit: string;
  /** UBL-TR birim kodu (TNE = ton) */
  unitCode: string;
  unitPrice: number;
  /** 1 birim ürün için kullanılan hurda (t) */
  inputRatio: number;
  /** Ürünün enerji yoğunluğu çarpanı (HEA 200 = 1,0) */
  processFactor: number;
  gtip: string;
}

export const KOBI_PRODUCTS: Product[] = [
  { id: "hea200", name: "Çelik profil HEA 200", unit: "t", unitCode: "TNE", unitPrice: 33800, inputRatio: 1.2, processFactor: 1.0, gtip: "7216.33" },
  { id: "kutu40", name: "Kutu profil 40×40×3", unit: "t", unitCode: "TNE", unitPrice: 36500, inputRatio: 1.2, processFactor: 1.15, gtip: "7306.61" },
  { id: "kosebent50", name: "Köşebent L 50×50×5", unit: "t", unitCode: "TNE", unitPrice: 32400, inputRatio: 1.2, processFactor: 0.95, gtip: "7216.21" },
  { id: "lama50", name: "Lama çelik 50×5", unit: "t", unitCode: "TNE", unitPrice: 31900, inputRatio: 1.15, processFactor: 0.9, gtip: "7214.91" },
];

export interface Customer {
  id: string;
  name: string;
  city: string;
  vkn: string;
}

export const KOBI_CUSTOMERS: Customer[] = [
  { id: COMPANIES.egeMakine.id, name: COMPANIES.egeMakine.name, city: COMPANIES.egeMakine.city, vkn: COMPANIES.egeMakine.vkn },
  { id: "kuzey-otomotiv", name: "Kuzey Otomotiv Yan Sanayi A.Ş.", city: "Bursa", vkn: "9990000055" },
  { id: "akdeniz-yapi", name: "Akdeniz Yapı Market Ltd.", city: "Antalya", vkn: "9990000066" },
];

export interface MonthlyRecord {
  month: string; // "2026-01"
  /** Üretim (ton) */
  production: number;
  /** Enerji faturalarındaki faaliyet miktarları */
  activity: Record<EnergyType, number>;
  /** Hammadde faturalarıyla tedarikçiden gelen karbon (kg) */
  supplierKg: number;
  /** Firmanın beyan ettiği üretim (kendi) karbonu (kg) */
  declaredOwnKg: number;
  /** Beyanın kaynak bazında dağılımı (varsa) */
  declaredBreakdown?: Partial<Record<EnergyType, number>>;
  note?: string;
}

/** 2026 aylık üretim ve enerji verisi (Anadolu Çelik) */
export const KOBI_MONTHLY: MonthlyRecord[] = [
  { month: "2026-01", production: 372, activity: { elektrik: 196000, dogalgaz: 17800, mazot: 3700 }, supplierKg: 22320, declaredOwnKg: 132400 },
  { month: "2026-02", production: 365, activity: { elektrik: 190000, dogalgaz: 17200, mazot: 3600 }, supplierKg: 21900, declaredOwnKg: 126900 },
  {
    month: "2026-03", production: 388, activity: { elektrik: 205000, dogalgaz: 17000, mazot: 3900 }, supplierKg: 23280, declaredOwnKg: 110430,
    declaredBreakdown: { elektrik: 65900, dogalgaz: 34000, mazot: 10530 },
  },
  { month: "2026-04", production: 395, activity: { elektrik: 204000, dogalgaz: 15600, mazot: 3800 }, supplierKg: 23700, declaredOwnKg: 132100 },
  { month: "2026-05", production: 402, activity: { elektrik: 206000, dogalgaz: 14800, mazot: 3850 }, supplierKg: 24120, declaredOwnKg: 129800 },
  { month: "2026-06", production: 398, activity: { elektrik: 188000, dogalgaz: 14200, mazot: 3750 }, supplierKg: 23880, declaredOwnKg: 121900, note: "Çatı GES devreye girdi" },
  { month: "2026-07", production: 410, activity: { elektrik: 186000, dogalgaz: 14000, mazot: 3800 }, supplierKg: 24600, declaredOwnKg: 119600 },
  { month: "2026-08", production: 392, activity: { elektrik: 180000, dogalgaz: 13600, mazot: 3650 }, supplierKg: 23520, declaredOwnKg: 116900 },
  { month: "2026-09", production: 401, activity: { elektrik: 184000, dogalgaz: 15500, mazot: 3700 }, supplierKg: 24060, declaredOwnKg: 122300 },
  { month: "2026-10", production: 413, activity: { elektrik: 190000, dogalgaz: 21500, mazot: 3800 }, supplierKg: 24780, declaredOwnKg: 137200 },
  { month: "2026-11", production: 408, activity: { elektrik: 192000, dogalgaz: 15800, mazot: 3750 }, supplierKg: 24480, declaredOwnKg: 125700 },
  { month: "2026-12", production: 405, activity: { elektrik: 200000, dogalgaz: 15000, mazot: 3700 }, supplierKg: 24500, declaredOwnKg: 128400 },
];

export type IncomingKind = "elektrik" | "dogalgaz" | "mazot" | "hammadde";

export interface IncomingInvoice {
  id: string;
  no: string;
  date: string;
  supplier: string;
  kind: IncomingKind;
  description: string;
  quantity: number;
  unit: string;
  amountTL: number;
  /** Hammadde: tedarikçinin e-faturasındaki karbon (kg). Enerji için boş, faktörle hesaplanır. */
  supplierCarbonKg?: number;
  /** Hammadde: tedarikçi veri göndermediyse varsayılan faktör kullanılır */
  carbonSource?: "tedarikci-efatura" | "varsayilan";
  supplierStatus?: DataStatus;
  demoId?: string;
}

/** Aralık 2026 gelen faturalar (Anadolu Çelik) */
export const KOBI_INCOMING_INVOICES: IncomingInvoice[] = [
  {
    id: "in-1", no: "DHL2026000000784", date: "2026-12-02", supplier: COMPANIES.demirHurda.name, kind: "hammadde",
    description: "Ağır hurda (HMS 1/2)", quantity: 420, unit: "t", amountTL: 5964000,
    supplierCarbonKg: 21000, carbonSource: "tedarikci-efatura", supplierStatus: "dogrulanmis",
  },
  {
    id: "in-2", no: "OAK2026000003390", date: "2026-12-03", supplier: "Örnek Akaryakıt Ltd.", kind: "mazot",
    description: "Motorin – forklift ve saha araçları", quantity: 2200, unit: "litre", amountTL: 127600,
  },
  {
    id: "in-3", no: "OGD2026000021877", date: "2026-12-04", supplier: "Örnek Gaz Dağıtım A.Ş.", kind: "dogalgaz",
    description: "Doğalgaz – tav fırını", quantity: 15000, unit: "m³", amountTL: 213000,
  },
  {
    id: "in-4", no: "OEP2026000004512", date: "2026-12-05", supplier: "Örnek Elektrik Perakende A.Ş.", kind: "elektrik",
    description: "Elektrik – haddehane", quantity: 200000, unit: "kWh", amountTL: 694000,
  },
  {
    id: "in-5", no: "KHG2026000001208", date: "2026-12-08", supplier: "Kuzey Hurda Geri Dönüşüm", kind: "hammadde",
    description: "Karışık hurda", quantity: 40, unit: "t", amountTL: 548000,
    carbonSource: "varsayilan", supplierStatus: "veri-yok",
  },
  {
    id: "in-6", no: "DHL2026000000791", date: "2026-12-10", supplier: COMPANIES.demirHurda.name, kind: "hammadde",
    description: "Ağır hurda (HMS 1) – Ege Makine siparişi için", quantity: 6, unit: "t", amountTL: 85200,
    supplierCarbonKg: 300, carbonSource: "tedarikci-efatura", supplierStatus: "dogrulanmis", demoId: "gelen-hurda-demo",
  },
  {
    id: "in-7", no: "OAK2026000003471", date: "2026-12-12", supplier: "Örnek Akaryakıt Ltd.", kind: "mazot",
    description: "Motorin – sevkiyat kamyonu", quantity: 1500, unit: "litre", amountTL: 87000,
  },
];

export interface DraftLineSeed {
  productId: string;
  qty: number;
  unitPrice: number;
}

export interface IssuedInvoiceSeed {
  id: string;
  no: string;
  uuid: string;
  customerId: string;
  date: string;
  dueDays: number;
  lines: DraftLineSeed[];
  verification: "dogrulandi";
  financing: "yok" | "beklemede" | "onaylandi";
  applicationId?: string;
}

/** Daha önce kesilmiş faturalar (Anadolu Çelik) */
export const KOBI_ISSUED_SEED: IssuedInvoiceSeed[] = [
  {
    id: "inv-118", no: "ACP2026000000118", uuid: "5b0f2c1e-6a1d-4c8e-9f27-118000000118", customerId: "ege-makine",
    date: "2026-11-14", dueDays: 60, lines: [{ productId: "hea200", qty: 12, unitPrice: 33800 }],
    verification: "dogrulandi", financing: "onaylandi", applicationId: "app-118",
  },
  {
    id: "inv-119", no: "ACP2026000000119", uuid: "5b0f2c1e-6a1d-4c8e-9f27-119000000119", customerId: "kuzey-otomotiv",
    date: "2026-11-27", dueDays: 90, lines: [{ productId: "kutu40", qty: 8, unitPrice: 36500 }],
    verification: "dogrulandi", financing: "yok",
  },
  {
    id: "inv-120", no: "ACP2026000000120", uuid: "5b0f2c1e-6a1d-4c8e-9f27-120000000120", customerId: "akdeniz-yapi",
    date: "2026-12-03", dueDays: 45, lines: [{ productId: "lama50", qty: 6, unitPrice: 31900 }],
    verification: "dogrulandi", financing: "yok",
  },
  {
    id: "inv-121", no: "ACP2026000000121", uuid: "5b0f2c1e-6a1d-4c8e-9f27-121000000121", customerId: "ege-makine",
    date: "2026-12-09", dueDays: 60, lines: [{ productId: "kosebent50", qty: 4, unitPrice: 32400 }],
    verification: "dogrulandi", financing: "beklemede", applicationId: "app-121",
  },
];

/** Bir sonraki fatura sıra numarası */
export const KOBI_NEXT_INVOICE_SEQ = 122;

/**
 * Yıl başından bu yana önceki finansmanlardan sağlanan tasarruf (TL) – kesilen fatura listesindekiler hariç.
 * Ağustos ve Eylül finansmanları (bkz. BANK_PORTFOLIO_HISTORY pf-04, pf-07; 60 gün, A karne, −3 puan).
 */
export const KOBI_PAST_SAVINGS_TL = 5621.92;

/** Demo senaryosundaki fatura taslağı: Ege Makine'ye 5 t HEA 200, 75 gün vade */
export const DEMO_INVOICE_DRAFT = {
  customerId: "ege-makine",
  dueDays: 75,
  lines: [{ productId: "hea200", qty: 5, unitPrice: 33800 }],
};

// ─────────────────────────────────────────────────────────────
// Banka: Örnek Bank
// ─────────────────────────────────────────────────────────────

/** Standart yıllık iskonto oranı (%) – demo */
export const STANDARD_ANNUAL_RATE = 36;

export interface BankApplicationSeed {
  id: string;
  companyName: string;
  invoiceNo: string;
  date: string;
  amount: number;
  dueDays: number;
  score: number;
  verified: boolean;
  carbonKg: number;
  status: "beklemede" | "onaylandi" | "reddedildi";
  linkedInvoiceId?: string;
}

export const BANK_APPLICATIONS_SEED: BankApplicationSeed[] = [
  { id: "app-118", companyName: COMPANIES.anadoluCelik.name, invoiceNo: "ACP2026000000118", date: "2026-11-15", amount: 486720, dueDays: 60, score: 87, verified: true, carbonKg: 4548, status: "onaylandi", linkedInvoiceId: "inv-118" },
  { id: "app-121", companyName: COMPANIES.anadoluCelik.name, invoiceNo: "ACP2026000000121", date: "2026-12-10", amount: 155520, dueDays: 60, score: 87, verified: true, carbonKg: 1452, status: "beklemede", linkedInvoiceId: "inv-121" },
  { id: "app-301", companyName: "Marmara Döküm San. A.Ş.", invoiceNo: "MDS2026000000877", date: "2026-12-11", amount: 412000, dueDays: 90, score: 58, verified: false, carbonKg: 18400, status: "beklemede" },
  { id: "app-302", companyName: "Karadeniz Hidrolik Ltd.", invoiceNo: "KRH2026000000412", date: "2026-12-12", amount: 238500, dueDays: 45, score: 72, verified: true, carbonKg: 3120, status: "beklemede" },
  { id: "app-303", companyName: "Bursa Kauçuk Bant A.Ş.", invoiceNo: "BKB2026000000655", date: "2026-12-13", amount: 154200, dueDays: 60, score: 54, verified: false, carbonKg: 2860, status: "beklemede" },
  { id: "app-304", companyName: "Kocaeli Rulman San. A.Ş.", invoiceNo: "KRS2026000001903", date: "2026-12-08", amount: 96000, dueDays: 30, score: 41, verified: true, carbonKg: 1740, status: "onaylandi" },
  { id: "app-305", companyName: "İzmir Boya Kimya A.Ş.", invoiceNo: "IBK2026000000318", date: "2026-12-06", amount: 310000, dueDays: 75, score: 69, verified: true, carbonKg: 2410, status: "onaylandi" },
  { id: "app-306", companyName: COMPANIES.demirHurda.name, invoiceNo: "DHL2026000000752", date: "2026-12-04", amount: 340800, dueDays: 30, score: 84, verified: true, carbonKg: 1000, status: "onaylandi" },
  { id: "app-307", companyName: "Gebze Elektronik Kart Ltd.", invoiceNo: "GEK2026000000097", date: "2026-12-05", amount: 128400, dueDays: 60, score: 31, verified: false, carbonKg: 980, status: "reddedildi" },
];

export interface PortfolioItem {
  id: string;
  month: string;
  companyName: string;
  amount: number;
  score: number;
  carbonKg: number;
}

/** Daha önce finanse edilmiş faturalar (Temmuz–Kasım 2026) */
export const BANK_PORTFOLIO_HISTORY: PortfolioItem[] = [
  { id: "pf-01", month: "2026-07", companyName: COMPANIES.demirHurda.name, amount: 412000, score: 84, carbonKg: 1450 },
  { id: "pf-02", month: "2026-07", companyName: "Kocaeli Rulman San. A.Ş.", amount: 188000, score: 39, carbonKg: 3410 },
  { id: "pf-03", month: "2026-07", companyName: "İzmir Boya Kimya A.Ş.", amount: 264000, score: 66, carbonKg: 2050 },
  { id: "pf-04", month: "2026-08", companyName: COMPANIES.anadoluCelik.name, amount: 538000, score: 83, carbonKg: 5980 },
  { id: "pf-05", month: "2026-08", companyName: "Marmara Döküm San. A.Ş.", amount: 690000, score: 52, carbonKg: 26400 },
  { id: "pf-06", month: "2026-08", companyName: "Karadeniz Hidrolik Ltd.", amount: 174000, score: 70, carbonKg: 2300 },
  { id: "pf-07", month: "2026-09", companyName: COMPANIES.anadoluCelik.name, amount: 602000, score: 85, carbonKg: 6620 },
  { id: "pf-08", month: "2026-09", companyName: "Bursa Kauçuk Bant A.Ş.", amount: 221000, score: 51, carbonKg: 4100 },
  { id: "pf-09", month: "2026-09", companyName: "Trakya Elektromotor Ltd.", amount: 143000, score: 28, carbonKg: 3900 },
  { id: "pf-10", month: "2026-10", companyName: COMPANIES.demirHurda.name, amount: 455000, score: 85, carbonKg: 1610 },
  { id: "pf-11", month: "2026-10", companyName: "İzmir Boya Kimya A.Ş.", amount: 298000, score: 68, carbonKg: 2290 },
  { id: "pf-12", month: "2026-10", companyName: "Kocaeli Rulman San. A.Ş.", amount: 132000, score: 40, carbonKg: 2380 },
  { id: "pf-13", month: "2026-11", companyName: "Karadeniz Hidrolik Ltd.", amount: 256000, score: 72, carbonKg: 3350 },
  { id: "pf-14", month: "2026-11", companyName: "Marmara Döküm San. A.Ş.", amount: 515000, score: 56, carbonKg: 19800 },
];

// ─────────────────────────────────────────────────────────────
// İhracatçı: Ege Makine A.Ş.
// ─────────────────────────────────────────────────────────────

export interface Supplier {
  id: string;
  name: string;
  category: string;
  /** Karbon karnesi puanı (veri yoksa null) */
  score: number | null;
  status: DataStatus | "davet-edildi";
  /** Yıllık alım (TL) */
  annualSpend: number;
  /** Ege Makine'ye yıllık devrettiği karbon (t CO₂e) */
  carbonT: number;
  email?: string;
}

export const EXPORTER_SUPPLIERS: Supplier[] = [
  { id: "anadolu-celik", name: COMPANIES.anadoluCelik.name, category: "Çelik profil", score: 87, status: "dogrulanmis", annualSpend: 14200000, carbonT: 588 },
  { id: "marmara-dokum", name: "Marmara Döküm San. A.Ş.", category: "Döküm parçalar", score: 58, status: "beklemede", annualSpend: 4650000, carbonT: 118 },
  { id: "trakya-elektromotor", name: "Trakya Elektromotor Ltd.", category: "Elektrik motorları", score: null, status: "veri-yok", annualSpend: 3100000, carbonT: 46 },
  { id: "karadeniz-hidrolik", name: "Karadeniz Hidrolik Ltd.", category: "Hidrolik üniteler", score: 72, status: "dogrulanmis", annualSpend: 2850000, carbonT: 58 },
  { id: "izmir-boya", name: "İzmir Boya Kimya A.Ş.", category: "Endüstriyel boya", score: 69, status: "dogrulanmis", annualSpend: 940000, carbonT: 31 },
  { id: "gebze-elektronik", name: "Gebze Elektronik Kart Ltd.", category: "Kontrol kartları", score: null, status: "veri-yok", annualSpend: 1720000, carbonT: 28 },
  { id: "bursa-kaucuk", name: "Bursa Kauçuk Bant A.Ş.", category: "Konveyör bantları", score: 54, status: "beklemede", annualSpend: 610000, carbonT: 12 },
  { id: "kocaeli-rulman", name: "Kocaeli Rulman San. A.Ş.", category: "Rulman ve bağlantı", score: 41, status: "dogrulanmis", annualSpend: 880000, carbonT: 23 },
];

export type ChainNodeKind = "tedarikci" | "kendi";

export interface ChainNode {
  id: string;
  company: string;
  item: string;
  carbonKg: number;
  kind: ChainNodeKind;
  status?: DataStatus;
  score?: number;
  children?: ChainNode[];
}

export interface ExportProduct {
  id: string;
  name: string;
  model: string;
  /** AB Kombine Nomenklatür kodu */
  cn: string;
  unit: string;
  /** 2026'da AB'ye ihraç edilen miktar */
  annualQty: number;
  /** Gerçek veriyle hesaplanan birim gömülü karbon (kg) */
  actualKgPerUnit: number;
  /** AB varsayılan değeri yaklaşımıyla birim gömülü karbon (kg) – demo */
  defaultKgPerUnit: number;
  buyer: string;
  /** Ürünün karbon ağacı (kökün çocukları) */
  tree: ChainNode[];
}

const anadoluNode = (id: string, item: string, hurdaKg: number, ownKg: number): ChainNode => ({
  id,
  company: COMPANIES.anadoluCelik.name,
  item,
  carbonKg: hurdaKg + ownKg,
  kind: "tedarikci",
  status: "dogrulanmis",
  score: 87,
  children: [
    { id: `${id}-hurda`, company: COMPANIES.demirHurda.name, item: "Hurda", carbonKg: hurdaKg, kind: "tedarikci", status: "dogrulanmis", score: 84 },
    { id: `${id}-kendi`, company: COMPANIES.anadoluCelik.name, item: "Kendi üretimi (elektrik, doğalgaz, mazot)", carbonKg: ownKg, kind: "kendi" },
  ],
});

export const EXPORT_PRODUCTS: ExportProduct[] = [
  {
    id: "cnc", name: "CNC Tezgâhı", model: "EM-CNC 500", cn: "8458 11", unit: "adet", annualQty: 36,
    actualKgPerUnit: 2400, defaultKgPerUnit: 4100, buyer: COMPANIES.muller.name,
    tree: [
      anadoluNode("cnc-celik", "Çelik profil (5 t)", 300, 1600),
      { id: "cnc-dokum", company: "Marmara Döküm San. A.Ş.", item: "Döküm tezgâh gövdesi", carbonKg: 140, kind: "tedarikci", status: "beklemede", score: 58 },
      { id: "cnc-motor", company: "Trakya Elektromotor Ltd.", item: "Servo motor seti", carbonKg: 80, kind: "tedarikci", status: "veri-yok" },
      { id: "cnc-kendi", company: COMPANIES.egeMakine.name, item: "Kendi üretimi (işleme, montaj, boya, test)", carbonKg: 280, kind: "kendi" },
    ],
  },
  {
    id: "pres", name: "Hidrolik Pres", model: "EM-HP 200", cn: "8462 61", unit: "adet", annualQty: 18,
    actualKgPerUnit: 3600, defaultKgPerUnit: 6200, buyer: COMPANIES.muller.name,
    tree: [
      anadoluNode("pres-celik", "Çelik profil ve lama (6 t)", 360, 1920),
      { id: "pres-dokum", company: "Marmara Döküm San. A.Ş.", item: "Silindir gövdesi", carbonKg: 460, kind: "tedarikci", status: "beklemede", score: 58 },
      { id: "pres-hidrolik", company: "Karadeniz Hidrolik Ltd.", item: "Hidrolik güç ünitesi", carbonKg: 380, kind: "tedarikci", status: "dogrulanmis", score: 72 },
      { id: "pres-motor", company: "Trakya Elektromotor Ltd.", item: "Pompa motoru", carbonKg: 120, kind: "tedarikci", status: "veri-yok" },
      { id: "pres-kendi", company: COMPANIES.egeMakine.name, item: "Kendi üretimi (kaynak, montaj, test)", carbonKg: 360, kind: "kendi" },
    ],
  },
  {
    id: "konveyor", name: "Konveyör Sistemi", model: "EM-KS 12", cn: "8428 33", unit: "adet", annualQty: 60,
    actualKgPerUnit: 1100, defaultKgPerUnit: 1900, buyer: COMPANIES.muller.name,
    tree: [
      anadoluNode("kon-celik", "Kutu profil (1,6 t)", 100, 580),
      { id: "kon-bant", company: "Bursa Kauçuk Bant A.Ş.", item: "Konveyör bandı", carbonKg: 190, kind: "tedarikci", status: "beklemede", score: 54 },
      { id: "kon-motor", company: "Trakya Elektromotor Ltd.", item: "Tahrik motoru", carbonKg: 90, kind: "tedarikci", status: "veri-yok" },
      { id: "kon-kendi", company: COMPANIES.egeMakine.name, item: "Kendi üretimi (kesim, kaynak, montaj)", carbonKg: 140, kind: "kendi" },
    ],
  },
  {
    id: "konstruksiyon", name: "Çelik konstrüksiyon parçaları", model: "Tezgâh şasesi (yedek)", cn: "7308 90", unit: "t", annualQty: 120,
    actualKgPerUnit: 520, defaultKgPerUnit: 2400, buyer: COMPANIES.muller.name,
    tree: [
      anadoluNode("kst-celik", "Çelik profil (1 t)", 60, 320),
      { id: "kst-kendi", company: COMPANIES.egeMakine.name, item: "Kendi üretimi (kesim, kaynak)", carbonKg: 140, kind: "kendi" },
    ],
  },
];

/** Kapsam 3 (Kategori 1 ve 4) – 2026 yıllık, t CO₂e */
export const SCOPE3_CATEGORIES = [
  { category: "Çelik ve metal ürünler", real: 588, estimated: 24 },
  { category: "Döküm parçalar", real: 0, estimated: 118 },
  { category: "Motorlar ve elektronik", real: 0, estimated: 74 },
  { category: "Hidrolik bileşenler", real: 52, estimated: 6 },
  { category: "Nakliye (Kategori 4)", real: 0, estimated: 52 },
  { category: "Boya ve kimyasallar", real: 27, estimated: 4 },
  { category: "Rulman ve bağlantı", real: 14, estimated: 9 },
];

/** SKDM sertifika fiyatı varsayımı (€/t CO₂e) – demo */
export const CBAM_PRICE_EUR = 78;

export const SKDM_PERIOD = "2026 (1 Ocak – 31 Aralık)";
