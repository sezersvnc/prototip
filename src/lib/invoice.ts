// E-fatura oluşturma yardımcıları (KOBİ tarafı)

import { financingQuote, kobiCurrentCard, productCarbon, verifyInvoiceCarbon } from "./carbon";
import { KOBI_CUSTOMERS, KOBI_PRODUCTS, type Product } from "./mock-data";

export const KDV_RATE = 20;

export type VerificationStatus = "bekliyor" | "kontrol-ediliyor" | "dogrulandi" | "uyari";
export type FinancingStatus = "yok" | "beklemede" | "onaylandi" | "reddedildi";

export interface DraftLine {
  key: string;
  productId: string;
  qty: number;
  unitPrice: number;
}

export interface InvoiceDraft {
  customerId: string;
  dueDays: number;
  lines: DraftLine[];
}

export interface InvoiceLine {
  productId: string;
  name: string;
  unit: string;
  unitCode: string;
  gtip: string;
  qty: number;
  unitPrice: number;
  amount: number;
  upstreamKg: number;
  ownKg: number;
  carbonKg: number;
  intensity: number;
}

export interface InvoiceTotals {
  subtotal: number;
  vat: number;
  total: number;
  carbonKg: number;
  upstreamKg: number;
  ownKg: number;
}

export interface IssuedInvoice extends InvoiceTotals {
  id: string;
  no: string;
  uuid: string;
  customerId: string;
  customerName: string;
  date: string;
  dueDays: number;
  lines: InvoiceLine[];
  verification: VerificationStatus;
  verificationResult?: { expectedKg: number; deviationPct: number };
  financing: FinancingStatus;
  applicationId?: string;
  isDemo?: boolean;
}

export function getProduct(id: string): Product {
  return KOBI_PRODUCTS.find((p) => p.id === id) ?? KOBI_PRODUCTS[0];
}

export function getCustomer(id: string) {
  return KOBI_CUSTOMERS.find((c) => c.id === id) ?? KOBI_CUSTOMERS[0];
}

export function buildLines(lines: { productId: string; qty: number; unitPrice: number }[]): InvoiceLine[] {
  return lines.map((l) => {
    const p = getProduct(l.productId);
    const qty = Number.isFinite(l.qty) ? Math.max(0, l.qty) : 0;
    const unitPrice = Number.isFinite(l.unitPrice) ? Math.max(0, l.unitPrice) : 0;
    const c = productCarbon(p, qty);
    return {
      productId: p.id,
      name: p.name,
      unit: p.unit,
      unitCode: p.unitCode,
      gtip: p.gtip,
      qty,
      unitPrice,
      amount: qty * unitPrice,
      upstreamKg: c.upstreamKg,
      ownKg: c.ownKg,
      carbonKg: c.totalKg,
      intensity: c.intensity,
    };
  });
}

export function invoiceTotals(lines: InvoiceLine[]): InvoiceTotals {
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const vat = (subtotal * KDV_RATE) / 100;
  return {
    subtotal,
    vat,
    total: subtotal + vat,
    carbonKg: lines.reduce((s, l) => s + l.carbonKg, 0),
    upstreamKg: lines.reduce((s, l) => s + l.upstreamKg, 0),
    ownKg: lines.reduce((s, l) => s + l.ownKg, 0),
  };
}

export function invoiceNo(seq: number) {
  return `ACP2026${String(seq).padStart(9, "0")}`;
}

export function buildInvoice(args: {
  id: string;
  no: string;
  uuid: string;
  customerId: string;
  date: string;
  dueDays: number;
  lines: { productId: string; qty: number; unitPrice: number }[];
  verification: VerificationStatus;
  financing: FinancingStatus;
  applicationId?: string;
  isDemo?: boolean;
}): IssuedInvoice {
  const lines = buildLines(args.lines);
  const totals = invoiceTotals(lines);
  const invoice: IssuedInvoice = {
    ...totals,
    id: args.id,
    no: args.no,
    uuid: args.uuid,
    customerId: args.customerId,
    customerName: getCustomer(args.customerId).name,
    date: args.date,
    dueDays: args.dueDays,
    lines,
    verification: args.verification,
    financing: args.financing,
    applicationId: args.applicationId,
    isDemo: args.isDemo,
  };
  if (args.verification === "dogrulandi") {
    const v = runInvoiceVerification(invoice);
    invoice.verificationResult = { expectedKg: v.expectedKg, deviationPct: v.deviationPct };
  }
  return invoice;
}

/** KOBİ faturası için erken ödeme teklifi (karne: bu ayın karbon karnesi) */
export function kobiInvoiceQuote(inv: Pick<IssuedInvoice, "total" | "dueDays" | "verification">) {
  return financingQuote({
    amount: inv.total,
    days: inv.dueDays,
    score: kobiCurrentCard().score,
    verified: inv.verification === "dogrulandi",
  });
}

export function runInvoiceVerification(inv: Pick<IssuedInvoice, "lines">) {
  return verifyInvoiceCarbon(
    inv.lines.map((l) => ({
      product: getProduct(l.productId),
      qty: l.qty,
      carbonKg: l.carbonKg,
      upstreamKg: l.upstreamKg,
    })),
  );
}
