// Demo senaryosu adımları: her adım ilgili panele gider, gerekli durumu hazırlar ve bir öğeyi vurgular.

import { cbamSummary, financingQuote, kobiCurrentCard } from "@/lib/carbon";
import { toast } from "sonner";
import { formatEUR, formatTL, formatTon } from "@/lib/format";
import type { IssuedInvoice } from "@/lib/invoice";
import { CBAM_PRICE_EUR, EXPORT_PRODUCTS } from "@/lib/mock-data";
import { ensureDemoInvoice, useAppStore, type AppState } from "@/store/app-store";
import { useDemoStore } from "@/store/demo-store";

export interface DemoStep {
  title: string;
  panel: string;
  route: string;
  highlightId: string;
  /** Mini zincirde hangi halka etkin: 0 hurdacı, 1 çelik, 2 banka, 3 makine/AB */
  chainIndex: number;
  description: (s: AppState) => string;
  prepare?: () => void;
  action?: {
    label: string;
    doneLabel?: string;
    run: () => void;
    isDone?: (s: AppState) => boolean;
  };
}

export function getDemoInvoice(s: AppState = useAppStore.getState()): IssuedInvoice | undefined {
  return s.demoInvoiceId ? s.issuedInvoices.find((i) => i.id === s.demoInvoiceId) : undefined;
}

function ensureVerified() {
  const inv = ensureDemoInvoice();
  if (inv.verification !== "dogrulandi") useAppStore.getState().verifyNow(inv.id);
  return inv.id;
}

function ensureApplication() {
  const id = ensureVerified();
  return useAppStore.getState().requestFinancing(id);
}

function ensureApproved() {
  const appId = ensureApplication();
  if (!appId) return;
  const app = useAppStore.getState().applications.find((a) => a.id === appId);
  if (app && app.status !== "onaylandi") useAppStore.getState().decideApplication(appId, "onaylandi");
}

function demoQuote(s: AppState) {
  const inv = getDemoInvoice(s);
  const amount = inv?.total ?? 202800;
  const days = inv?.dueDays ?? 75;
  return { amount, q: financingQuote({ amount, days, score: kobiCurrentCard().score, verified: true }) };
}

const CBAM = cbamSummary(EXPORT_PRODUCTS, CBAM_PRICE_EUR);

export const DEMO_STEPS: DemoStep[] = [
  {
    title: "Hurdacı fatura keser: 0,3 t",
    panel: "KOBİ paneli · Gelen faturalar",
    route: "/kobi/gelen-faturalar",
    highlightId: "gelen-hurda-demo",
    chainIndex: 0,
    description: () =>
      "Demir Hurda Ltd., Anadolu Çelik'e 6 t hurda satar ve e-faturasına 0,3 t CO₂e karbon bilgisini ekler. Fatura, Anadolu Çelik'in gelen faturalarına “tedarikçiden gelen karbon” etiketiyle düşer.",
  },
  {
    title: "Çelik üreticisi karbonunu ekler: 1,9 t",
    panel: "KOBİ paneli · Fatura kes",
    route: "/kobi/fatura-kes",
    highlightId: "fatura-karbon-ozet",
    chainIndex: 1,
    description: () =>
      "Anadolu Çelik, Ege Makine'ye 5 t HEA 200 profil satar. Sistem 0,3 t tedarikçi karbonuna, elektrik-doğalgaz-mazot faturalarından hesaplanan 1,6 t kendi karbonunu ekler. Karbon, UBL-TR XML'de ek belge olarak taşınır.",
    prepare: () => {
      if (!getDemoInvoice()) useAppStore.getState().loadDemoDraft();
    },
    action: {
      label: "Faturayı gönder",
      doneLabel: "Fatura gönderildi",
      run: () => {
        const inv = ensureDemoInvoice();
        toast.success("e-Fatura gönderildi", {
          description: `${inv.no} · ${inv.customerName} · ${formatTon(inv.carbonKg)}`,
        });
      },
      isDone: (s) => !!getDemoInvoice(s),
    },
  },
  {
    title: "Yapay zekâ doğrulaması geçer",
    panel: "KOBİ paneli · Doğrulama uyarıları",
    route: "/kobi/dogrulama",
    highlightId: "dogrulama-demo-fatura",
    chainIndex: 1,
    description: () =>
      "Beyan edilen 1,9 t; Aralık enerji faturaları ve hurda e-faturasıyla bağımsız olarak yeniden hesaplanır. Sapma ±%10 eşiğinin içinde: veri doğrulanır ve A karne finansmana açılır.",
    prepare: () => {
      ensureDemoInvoice();
    },
    action: {
      label: "Doğrulamayı çalıştır",
      doneLabel: "Doğrulandı",
      run: () => {
        const inv = ensureDemoInvoice();
        useAppStore.getState().startVerification(inv.id);
      },
      isDone: (s) => getDemoInvoice(s)?.verification === "dogrulandi",
    },
  },
  {
    title: "Banka indirimli iskontoyla finanse eder",
    panel: "Banka paneli · Finansman başvuruları",
    route: "/banka",
    highlightId: "basvuru-demo",
    chainIndex: 2,
    description: (s) => {
      const { amount, q } = demoQuote(s);
      return `Anadolu Çelik “Erken ödeme al” dedi. Örnek Bank, doğrulanmış veri ve A karne sayesinde standart %${q.standardRate} yerine %${q.greenRate} iskonto uygular: ${formatTL(amount, 0)}'lik faturada ${formatTL(q.saving)} tasarruf.`;
    },
    prepare: () => {
      ensureApplication();
    },
    action: {
      label: "Finansmanı onayla",
      doneLabel: "Onaylandı",
      run: () => {
        ensureApproved();
        toast.success("Finansman onaylandı", { description: "Anadolu Çelik Profil A.Ş. · yeşil iskonto uygulandı" });
      },
      isDone: (s) => {
        const inv = getDemoInvoice(s);
        return !!inv && inv.financing === "onaylandi";
      },
    },
  },
  {
    title: "Makine üreticisi SKDM raporunu alır: 2,4 t",
    panel: "İhracatçı paneli · SKDM / AB raporu",
    route: "/ihracatci/skdm-raporu",
    highlightId: "skdm-rapor-olustur",
    chainIndex: 3,
    description: () =>
      `Ege Makine, CNC Tezgâhı'nın 2,4 t gömülü karbonunu (1,9 t çelik + 0,5 t diğer parçalar ve kendi üretimi) tedarikçi verisiyle tek tıkla Müller Maschinen GmbH için raporlar. Varsayılan değer yerine gerçek veri: tahmini ${formatEUR(CBAM.savingEUR)} tasarruf.`,
    prepare: () => {
      ensureApproved();
    },
    action: {
      label: "Raporu oluştur",
      run: () => useDemoStore.getState().setReportOpen(true),
    },
  },
];

export const DEMO_SUMMARY = {
  cbamSavingEUR: CBAM.savingEUR,
};
