"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  BrainCircuit,
  Check,
  ChevronDown,
  CircleCheck,
  FilePlus,
  Info,
  LoaderCircle,
  ScanSearch,
  TriangleExclamationPoint,
  X,
} from "lucide-react";
import { StatusPill, VerificationBadge } from "@/components/shared/badges";
import { FactorNote } from "@/components/shared/demo-note";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KOBI_RULE_ALERTS } from "@/hooks/use-kobi-alerts";
import { TOLERANCE_PCT, type ValidationAlert } from "@/lib/carbon";
import { formatDate, formatKg, formatSignedPercent, formatTon, monthName } from "@/lib/format";
import { runInvoiceVerification, type IssuedInvoice } from "@/lib/invoice";
import { DEMO_MONTH, DEMO_TODAY } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export function VerificationView() {
  const invoices = useAppStore((s) => s.issuedInvoices);
  const resolved = useAppStore((s) => s.resolvedAlerts);
  const resolveAlert = useAppStore((s) => s.resolveAlert);

  const focus = invoices.filter((i) => i.verification !== "dogrulandi" || i.date === DEMO_TODAY || i.isDemo);
  const verifiedCount = invoices.filter((i) => i.verification === "dogrulandi").length;

  return (
    <>
      <PageHeader
        title="Doğrulama uyarıları"
        description="Beyan ettiğiniz karbon, kendi enerji ve hammadde faturalarınızla karşılaştırılır; tutarsızlık varsa uyarı çıkar."
      />

      <Card className="mb-4 bg-gradient-to-br from-brand-dark to-brand text-white ring-0">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/10">
            <BrainCircuit className="size-6 text-amber-300" aria-hidden />
          </span>
          <div className="flex-1">
            <p className="font-semibold">Yapay zekâ kontrolü</p>
            <p className="text-sm text-white/75">
              Prototipte kural tabanlı simülasyondur: beyan ↔ fatura sapması (±%{TOLERANCE_PCT}), ton başına enerji
              tüketiminde ani artış (&gt;%25) ve tedarikçi verisi eksikliği taranır.
            </p>
          </div>
          <div className="text-sm text-white/80">
            <span className="text-2xl font-semibold text-white">{verifiedCount}</span> doğrulanmış fatura
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="fatura-dogrulama" className="space-y-3">
        <h2 id="fatura-dogrulama" className="text-sm font-semibold text-brand-dark">
          Fatura doğrulamaları
        </h2>
        {focus.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center">
              <CircleCheck className="size-5 text-emerald-600" aria-hidden />
              <span className="flex-1">Bekleyen fatura doğrulaması yok. Yeni kestiğiniz faturalar burada kontrol edilir.</span>
              <Button asChild variant="outline" size="sm">
                <Link href="/kobi/fatura-kes">
                  <FilePlus /> Fatura kes
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          focus.map((inv) => <InvoiceVerificationCard key={inv.id} invoice={inv} />)
        )}
      </section>

      <section aria-labelledby="donemsel" className="mt-6 space-y-3">
        <h2 id="donemsel" className="text-sm font-semibold text-brand-dark">
          Dönemsel kontroller (2026)
        </h2>
        {KOBI_RULE_ALERTS.map((a) => (
          <AlertCard key={a.id} alert={a} resolved={resolved.includes(a.id)} onResolve={() => resolveAlert(a.id)} />
        ))}
        <FactorNote />
      </section>
    </>
  );
}

const SCAN_TASKS = [
  "Hurda e-faturaları eşleştiriliyor",
  `${monthName(DEMO_MONTH)} enerji faturaları yeniden hesaplanıyor`,
  "Ürün karbon yoğunluğu sektör aralığıyla kıyaslanıyor",
];

function InvoiceVerificationCard({ invoice }: { invoice: IssuedInvoice }) {
  const startVerification = useAppStore((s) => s.startVerification);
  const status = invoice.verification;
  const result = status === "dogrulandi" || status === "uyari" ? runInvoiceVerification(invoice) : null;

  return (
    <Card data-demo-id={invoice.isDemo ? "dogrulama-demo-fatura" : undefined}>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <span className="tabular font-mono text-sm">{invoice.no}</span>
          <VerificationBadge status={status} />
        </CardTitle>
        <CardDescription>
          {invoice.customerName} · {formatDate(invoice.date)} · beyan edilen karbon{" "}
          <span className="font-medium text-foreground">{formatTon(invoice.carbonKg)}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait" initial={false}>
          {status === "bekliyor" && (
            <motion.div
              key="bekliyor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <p className="flex-1 text-sm text-muted-foreground">
                Bu faturanın karbon beyanı henüz kontrol edilmedi. Doğrulama tamamlanınca fatura yeşil iskontoya uygun
                hâle gelir.
              </p>
              <Button onClick={() => startVerification(invoice.id)}>
                <ScanSearch /> Yapay zekâ kontrolünü çalıştır
              </Button>
            </motion.div>
          )}

          {status === "kontrol-ediliyor" && (
            <motion.ul key="tarama" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
              {SCAN_TASKS.map((t, i) => (
                <motion.li
                  key={t}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.4 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <LoaderCircle className="size-4 animate-spin text-violet-600" aria-hidden /> {t}…
                </motion.li>
              ))}
            </motion.ul>
          )}

          {result && (
            <motion.div key="sonuc" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <ul className="space-y-1.5">
                {result.checks.map((c) => (
                  <li key={c.label} className="flex items-start gap-2 text-sm">
                    {c.ok ? (
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-label="Geçti" />
                    ) : (
                      <X className="mt-0.5 size-4 shrink-0 text-red-600" aria-label="Kaldı" />
                    )}
                    <span>{c.label}</span>
                  </li>
                ))}
              </ul>
              <div
                className={cn(
                  "tabular grid gap-2 rounded-lg p-3 text-xs sm:grid-cols-3",
                  result.passed ? "bg-emerald-50 text-emerald-950" : "bg-red-50 text-red-950",
                )}
              >
                <div>
                  <p className="opacity-70">Beyan edilen</p>
                  <p className="font-semibold">{formatKg(invoice.carbonKg)}</p>
                </div>
                <div>
                  <p className="opacity-70">Faturalardan bağımsız hesap</p>
                  <p className="font-semibold">{formatKg(result.expectedKg)}</p>
                </div>
                <div>
                  <p className="opacity-70">Sapma</p>
                  <p className="flex items-center gap-1 font-semibold">
                    {formatSignedPercent(result.deviationPct)}
                    {result.passed && <BadgeCheck className="size-3.5" aria-hidden />}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

const SEVERITY = {
  uyari: { icon: TriangleExclamationPoint, label: "Uyarı", tone: "warn" as const, box: "border-amber-300 bg-amber-50/60", iconCls: "text-amber-600" },
  bilgi: { icon: Info, label: "Bilgi", tone: "info" as const, box: "border-sky-200 bg-sky-50/50", iconCls: "text-sky-600" },
  basarili: { icon: CircleCheck, label: "Uyumlu", tone: "good" as const, box: "border-emerald-200 bg-emerald-50/50", iconCls: "text-emerald-600" },
};

function AlertCard({ alert, resolved, onResolve }: { alert: ValidationAlert; resolved: boolean; onResolve: () => void }) {
  const [open, setOpen] = useState(alert.severity === "uyari" && alert.id.startsWith("beyan"));
  const s = SEVERITY[alert.severity];
  const Icon = s.icon;
  return (
    <div className={cn("rounded-xl border p-4", resolved ? "bg-muted/40 opacity-70" : s.box)}>
      <div className="flex items-start gap-3">
        <Icon className={cn("mt-0.5 size-5 shrink-0", resolved ? "text-muted-foreground" : s.iconCls)} aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{alert.title}</p>
            {resolved ? <StatusPill tone="neutral">Kontrol edildi</StatusPill> : <StatusPill tone={s.tone}>{s.label}</StatusPill>}
          </div>
          <p className="mt-1 text-sm">{alert.message}</p>
          {open && (
            <dl className="tabular mt-3 grid gap-x-6 gap-y-1 rounded-lg bg-white/70 p-3 text-xs ring-1 ring-black/5 sm:grid-cols-2">
              {alert.details.map((d) => (
                <div key={d.label} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{d.label}</dt>
                  <dd className="text-right font-medium">{d.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={() => setOpen(!open)} aria-expanded={open}>
              <ChevronDown className={cn("transition-transform", open && "rotate-180")} /> {open ? "Detayı gizle" : "Detayları gör"}
            </Button>
            {alert.severity !== "basarili" && !resolved && (
              <Button variant="outline" size="sm" onClick={onResolve}>
                <Check /> Kontrol ettim, kapat
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
