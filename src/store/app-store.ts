// Uygulama durumu: kesilen faturalar, finansman başvuruları, tedarikçiler…
// Zustand + localStorage ile kalıcıdır; "Demo verilerini sıfırla" ilk duruma döndürür.

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { kobiCurrentCard } from "@/lib/carbon";
import {
  buildInvoice,
  getProduct,
  invoiceNo,
  runInvoiceVerification,
  type InvoiceDraft,
  type IssuedInvoice,
} from "@/lib/invoice";
import {
  BANK_APPLICATIONS_SEED,
  DEMO_INVOICE_DRAFT,
  DEMO_TODAY,
  EXPORTER_SUPPLIERS,
  KOBI_ISSUED_SEED,
  KOBI_NEXT_INVOICE_SEQ,
  type BankApplicationSeed,
  type Supplier,
} from "@/lib/mock-data";

export type ApplicationStatus = BankApplicationSeed["status"];

export interface BankApplication extends BankApplicationSeed {
  isDemo?: boolean;
}

interface AppData {
  issuedInvoices: IssuedInvoice[];
  applications: BankApplication[];
  suppliers: Supplier[];
  resolvedAlerts: string[];
  draft: InvoiceDraft;
  invoiceSeq: number;
  lineSeq: number;
  demoInvoiceId: string | null;
}

interface AppActions {
  setDraft: (patch: Partial<Omit<InvoiceDraft, "lines">>) => void;
  updateDraftLine: (key: string, patch: Partial<{ productId: string; qty: number; unitPrice: number }>) => void;
  addDraftLine: () => void;
  removeDraftLine: (key: string) => void;
  resetDraft: () => void;
  loadDemoDraft: () => void;
  issueInvoice: (opts?: { isDemo?: boolean }) => IssuedInvoice | null;
  startVerification: (invoiceId: string) => void;
  verifyNow: (invoiceId: string) => void;
  requestFinancing: (invoiceId: string) => string | null;
  decideApplication: (appId: string, decision: "onaylandi" | "reddedildi") => void;
  inviteSupplier: (s: { name: string; email: string; category: string }) => void;
  resolveAlert: (id: string) => void;
  resetAll: () => void;
}

export type AppState = AppData & AppActions;

function defaultDraft(): InvoiceDraft {
  return {
    customerId: "ege-makine",
    dueDays: 60,
    lines: [{ key: "l-1", productId: "hea200", qty: 1, unitPrice: getProduct("hea200").unitPrice }],
  };
}

function initialData(): AppData {
  return {
    issuedInvoices: KOBI_ISSUED_SEED.map((s) =>
      buildInvoice({ ...s, verification: s.verification, financing: s.financing }),
    ).reverse(),
    applications: BANK_APPLICATIONS_SEED.map((a) => ({ ...a })),
    suppliers: EXPORTER_SUPPLIERS.map((s) => ({ ...s })),
    resolvedAlerts: [],
    draft: defaultDraft(),
    invoiceSeq: KOBI_NEXT_INVOICE_SEQ,
    lineSeq: 2,
    demoInvoiceId: null,
  };
}

function uuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialData(),

      setDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),

      updateDraftLine: (key, patch) =>
        set((s) => ({
          draft: {
            ...s.draft,
            lines: s.draft.lines.map((l) => {
              if (l.key !== key) return l;
              const next = { ...l, ...patch };
              // Ürün değişince birim fiyatı ürün listesinden getir
              if (patch.productId && patch.productId !== l.productId && patch.unitPrice == null) {
                next.unitPrice = getProduct(patch.productId).unitPrice;
              }
              return next;
            }),
          },
        })),

      addDraftLine: () =>
        set((s) => {
          const used = new Set(s.draft.lines.map((l) => l.productId));
          const pid = ["hea200", "kutu40", "kosebent50", "lama50"].find((p) => !used.has(p)) ?? "hea200";
          return {
            lineSeq: s.lineSeq + 1,
            draft: {
              ...s.draft,
              lines: [...s.draft.lines, { key: `l-${s.lineSeq}`, productId: pid, qty: 1, unitPrice: getProduct(pid).unitPrice }],
            },
          };
        }),

      removeDraftLine: (key) =>
        set((s) => ({
          draft: { ...s.draft, lines: s.draft.lines.filter((l) => l.key !== key) },
        })),

      resetDraft: () => set({ draft: defaultDraft() }),

      loadDemoDraft: () =>
        set((s) => ({
          lineSeq: s.lineSeq + 1,
          draft: {
            customerId: DEMO_INVOICE_DRAFT.customerId,
            dueDays: DEMO_INVOICE_DRAFT.dueDays,
            lines: DEMO_INVOICE_DRAFT.lines.map((l, i) => ({ ...l, key: `demo-${s.lineSeq}-${i}` })),
          },
        })),

      issueInvoice: (opts) => {
        const s = get();
        const lines = s.draft.lines.filter((l) => l.qty > 0);
        if (lines.length === 0) return null;
        const seq = s.invoiceSeq;
        const inv = buildInvoice({
          id: `inv-${seq}`,
          no: invoiceNo(seq),
          uuid: uuid(),
          customerId: s.draft.customerId,
          date: DEMO_TODAY,
          dueDays: s.draft.dueDays,
          lines,
          verification: "bekliyor",
          financing: "yok",
          isDemo: opts?.isDemo,
        });
        set({
          issuedInvoices: [inv, ...s.issuedInvoices],
          invoiceSeq: seq + 1,
          demoInvoiceId: opts?.isDemo ? inv.id : s.demoInvoiceId,
          draft: defaultDraft(),
        });
        return inv;
      },

      startVerification: (invoiceId) => {
        const inv = get().issuedInvoices.find((i) => i.id === invoiceId);
        if (!inv || inv.verification === "kontrol-ediliyor" || inv.verification === "dogrulandi") return;
        set((s) => ({
          issuedInvoices: s.issuedInvoices.map((i) =>
            i.id === invoiceId ? { ...i, verification: "kontrol-ediliyor" } : i,
          ),
        }));
        setTimeout(() => get().verifyNow(invoiceId), 1800);
      },

      verifyNow: (invoiceId) =>
        set((s) => ({
          issuedInvoices: s.issuedInvoices.map((i) => {
            if (i.id !== invoiceId || i.verification === "dogrulandi") return i;
            const v = runInvoiceVerification(i);
            return {
              ...i,
              verification: v.passed ? "dogrulandi" : "uyari",
              verificationResult: { expectedKg: v.expectedKg, deviationPct: v.deviationPct },
            };
          }),
        })),

      requestFinancing: (invoiceId) => {
        const s = get();
        const inv = s.issuedInvoices.find((i) => i.id === invoiceId);
        if (!inv) return null;
        if (inv.applicationId && (inv.financing === "beklemede" || inv.financing === "onaylandi")) {
          return inv.applicationId;
        }
        const card = kobiCurrentCard();
        const app: BankApplication = {
          id: `app-${inv.id}-${s.applications.length}`,
          companyName: "Anadolu Çelik Profil A.Ş.",
          invoiceNo: inv.no,
          date: DEMO_TODAY,
          amount: inv.total,
          dueDays: inv.dueDays,
          score: card.score,
          verified: inv.verification === "dogrulandi",
          carbonKg: inv.carbonKg,
          status: "beklemede",
          linkedInvoiceId: inv.id,
          isDemo: inv.isDemo,
        };
        set({
          applications: [app, ...s.applications],
          issuedInvoices: s.issuedInvoices.map((i) =>
            i.id === invoiceId ? { ...i, financing: "beklemede", applicationId: app.id } : i,
          ),
        });
        return app.id;
      },

      decideApplication: (appId, decision) =>
        set((s) => {
          const app = s.applications.find((a) => a.id === appId);
          return {
            applications: s.applications.map((a) => (a.id === appId ? { ...a, status: decision } : a)),
            issuedInvoices: app?.linkedInvoiceId
              ? s.issuedInvoices.map((i) => (i.id === app.linkedInvoiceId ? { ...i, financing: decision } : i))
              : s.issuedInvoices,
          };
        }),

      inviteSupplier: ({ name, email, category }) =>
        set((s) => ({
          suppliers: [
            ...s.suppliers,
            {
              id: `davet-${s.suppliers.length + 1}`,
              name,
              email,
              category: category || "Belirtilmedi",
              score: null,
              status: "davet-edildi",
              annualSpend: 0,
              carbonT: 0,
            },
          ],
        })),

      resolveAlert: (id) =>
        set((s) => ({
          resolvedAlerts: s.resolvedAlerts.includes(id) ? s.resolvedAlerts : [...s.resolvedAlerts, id],
        })),

      resetAll: () => set(initialData()),
    }),
    {
      name: "katma-karbon-demo-v1",
      version: 1,
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : noopStorage)),
      partialize: (s): AppData => ({
        // Yarıda kalan doğrulamalar yenilemede "bekliyor"a döner
        issuedInvoices: s.issuedInvoices.map((i) =>
          i.verification === "kontrol-ediliyor" ? { ...i, verification: "bekliyor" } : i,
        ),
        applications: s.applications,
        suppliers: s.suppliers,
        resolvedAlerts: s.resolvedAlerts,
        draft: s.draft,
        invoiceSeq: s.invoiceSeq,
        lineSeq: s.lineSeq,
        demoInvoiceId: s.demoInvoiceId,
      }),
    },
  ),
);

// Not: zustand v5, hidrasyon sırasında sunucu anlık görüntüsü olarak getInitialState()
// kullanır; bu yüzden localStorage verisi hidrasyon uyuşmazlığı yaratmadan ilk render'dan
// hemen sonra ekrana gelir.

/** Demo faturasını (yoksa) oluşturur ve döndürür */
export function ensureDemoInvoice(): IssuedInvoice {
  const st = useAppStore.getState();
  const existing = st.demoInvoiceId ? st.issuedInvoices.find((i) => i.id === st.demoInvoiceId) : undefined;
  if (existing) return existing;
  st.loadDemoDraft();
  return useAppStore.getState().issueInvoice({ isDemo: true })!;
}
