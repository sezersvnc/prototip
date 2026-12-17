"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, Calculator, Plus, Send, Trash, X } from "lucide-react";
import { toast } from "sonner";
import { InvoicePreview } from "@/components/kobi/invoice-preview";
import { GradeBadge } from "@/components/shared/badges";
import { FactorNote } from "@/components/shared/demo-note";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { OWN_KG_PER_TON, scoreFromIntensity } from "@/lib/carbon";
import { formatDate, formatKg, formatNumber, formatTL, formatTon } from "@/lib/format";
import { buildLines, getCustomer, invoiceNo, invoiceTotals, type IssuedInvoice } from "@/lib/invoice";
import { DEMO_TODAY, KOBI_CUSTOMERS, KOBI_PRODUCTS, SCRAP_KG_PER_T } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";
import { useDemoStore } from "@/store/demo-store";

const DUE_OPTIONS = [30, 45, 60, 75, 90, 120];

export function InvoiceForm() {
  const router = useRouter();
  const draft = useAppStore((s) => s.draft);
  const seq = useAppStore((s) => s.invoiceSeq);
  const setDraft = useAppStore((s) => s.setDraft);
  const updateLine = useAppStore((s) => s.updateDraftLine);
  const addLine = useAppStore((s) => s.addDraftLine);
  const removeLine = useAppStore((s) => s.removeDraftLine);
  const issueInvoice = useAppStore((s) => s.issueInvoice);
  const demoStep = useDemoStore((s) => (s.open ? s.step : -1));
  const [lastIssued, setLastIssued] = useState<IssuedInvoice | null>(null);
  const customerId = useId();
  const dueId = useId();

  const lines = useMemo(() => buildLines(draft.lines.filter((l) => l.qty > 0)), [draft.lines]);
  const totals = useMemo(() => invoiceTotals(lines), [lines]);
  const customer = getCustomer(draft.customerId);
  const qtyTotal = lines.reduce((s, l) => s + l.qty, 0);
  const intensity = qtyTotal > 0 ? totals.carbonKg / qtyTotal : 0;
  const upstreamShare = totals.carbonKg > 0 ? (totals.upstreamKg / totals.carbonKg) * 100 : 0;

  const send = () => {
    const inv = issueInvoice({ isDemo: demoStep === 1 });
    if (!inv) {
      toast.error("En az bir ürün satırı ve sıfırdan büyük miktar girin.");
      return;
    }
    setLastIssued(inv);
    toast.success("e-Fatura gönderildi", {
      description: `${inv.no} · ${inv.customerName} · ${formatTon(inv.carbonKg)}`,
      action: { label: "Kesilen faturalar", onClick: () => router.push("/kobi/kesilen-faturalar") },
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <PageHeader
        title="Fatura kes"
        description="Ürün satırlarını girin; her satırın karbon değeri tedarikçi faturalarınızdan ve enerji tüketiminizden otomatik hesaplanır ve e-faturaya ek alan olarak eklenir."
      />

      {lastIssued && (
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-emerald-600/30 bg-emerald-50 p-4 sm:flex-row sm:items-center">
          <BadgeCheck className="size-6 shrink-0 text-emerald-700" aria-hidden />
          <div className="flex-1 text-sm">
            <p className="font-semibold text-emerald-900">
              {lastIssued.no} numaralı e-fatura {lastIssued.customerName} firmasına gönderildi.
            </p>
            <p className="text-emerald-900/80">
              {formatTL(lastIssued.total)} · {formatTon(lastIssued.carbonKg)} karbon müşterinize devredildi. Fatura
              “Kesilen faturalar” listesine eklendi.
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild size="sm">
              <Link href="/kobi/kesilen-faturalar">
                Kesilen faturalar <ArrowRight />
              </Link>
            </Button>
            <Button size="icon-sm" variant="ghost" aria-label="Bildirimi kapat" onClick={() => setLastIssued(null)}>
              <X />
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Fatura bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor={customerId}>Müşteri</Label>
                <Select value={draft.customerId} onValueChange={(v) => setDraft({ customerId: v })}>
                  <SelectTrigger id={customerId} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {KOBI_CUSTOMERS.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} · {c.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Fatura tarihi</Label>
                <Input value={formatDate(DEMO_TODAY)} readOnly className="tabular bg-muted/50" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={dueId}>Vade</Label>
                <Select value={String(draft.dueDays)} onValueChange={(v) => setDraft({ dueDays: Number(v) })}>
                  <SelectTrigger id={dueId} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DUE_OPTIONS.map((d) => (
                      <SelectItem key={d} value={String(d)}>
                        {d} gün
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Fatura no</Label>
                <Input value={invoiceNo(seq)} readOnly className="tabular bg-muted/50 font-mono text-xs" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ürün satırları</CardTitle>
              <CardDescription>Karbon değeri her satır için otomatik hesaplanır</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {draft.lines.map((l, idx) => {
                const computed = buildLines([l])[0];
                return (
                  <div key={l.key} className="rounded-xl border p-3">
                    <div className="grid grid-cols-12 gap-2">
                      <div className="col-span-12 space-y-1 sm:col-span-6">
                        <Label className="text-xs text-muted-foreground">Ürün {idx + 1}</Label>
                        <Select value={l.productId} onValueChange={(v) => updateLine(l.key, { productId: v })}>
                          <SelectTrigger className="w-full" aria-label={`Ürün ${idx + 1}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {KOBI_PRODUCTS.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-5 space-y-1 sm:col-span-2">
                        <Label className="text-xs text-muted-foreground">Miktar (t)</Label>
                        <Input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step={0.5}
                          aria-label={`Ürün ${idx + 1} miktarı (ton)`}
                          value={l.qty === 0 ? "" : l.qty}
                          onChange={(e) => updateLine(l.key, { qty: Number(e.target.value) || 0 })}
                          className="tabular"
                        />
                      </div>
                      <div className="col-span-5 space-y-1 sm:col-span-3">
                        <Label className="text-xs text-muted-foreground">Birim fiyat (TL/t)</Label>
                        <Input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step={100}
                          aria-label={`Ürün ${idx + 1} birim fiyatı`}
                          value={l.unitPrice === 0 ? "" : l.unitPrice}
                          onChange={(e) => updateLine(l.key, { unitPrice: Number(e.target.value) || 0 })}
                          className="tabular"
                        />
                      </div>
                      <div className="col-span-2 flex items-end justify-end sm:col-span-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Ürün ${idx + 1} satırını sil`}
                          disabled={draft.lines.length === 1}
                          onClick={() => removeLine(l.key)}
                        >
                          <Trash />
                        </Button>
                      </div>
                    </div>
                    <div className="tabular mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">Tutar: {formatTL(computed.amount)}</span>
                      <span className="rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-900 ring-1 ring-amber-200">
                        Karbon: {formatKg(computed.carbonKg)} ({formatTon(computed.upstreamKg, 2, false)} t tedarikçi +{" "}
                        {formatTon(computed.ownKg, 2, false)} t kendi)
                      </span>
                    </div>
                  </div>
                );
              })}
              <Button variant="outline" onClick={addLine} disabled={draft.lines.length >= KOBI_PRODUCTS.length}>
                <Plus /> Satır ekle
              </Button>
            </CardContent>
          </Card>

          <Card data-demo-id="fatura-karbon-ozet" className="border-amber-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="size-4 text-brand" /> Karbon hesabı (otomatik)
              </CardTitle>
              <CardDescription>KDV mantığı: gelen karbon + kendi karbonun = devredilen karbon</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xs text-muted-foreground">Tedarikçiden devralınan</p>
                  <p className="tabular text-lg font-semibold">{formatTon(totals.upstreamKg)}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Hurda e-faturası: {formatNumber(SCRAP_KG_PER_T)} kg CO₂e/t × ürün başına ≈1,2 t hurda
                  </p>
                </div>
                <span className="hidden text-center text-xl font-semibold text-muted-foreground sm:block">+</span>
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xs text-muted-foreground">Kendi üretim karbonu</p>
                  <p className="tabular text-lg font-semibold">{formatTon(totals.ownKg)}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Son 3 ay enerji faturaları: {formatNumber(OWN_KG_PER_TON)} kg CO₂e/t × ürün çarpanı
                  </p>
                </div>
                <span className="hidden text-center text-xl font-semibold text-muted-foreground sm:block">=</span>
                <div className="rounded-lg bg-amber-100 p-3 ring-1 ring-amber-300">
                  <p className="text-xs text-amber-950/80">Faturaya eklenen karbon</p>
                  <p className="tabular text-2xl font-semibold text-amber-950">{formatTon(totals.carbonKg)}</p>
                  <p className="text-[11px] text-amber-950/70">{formatKg(totals.carbonKg)}</p>
                </div>
              </div>
              <div>
                <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted" role="img" aria-label="Karbon dağılımı">
                  <div className="h-full rounded-l-full bg-[#c27c0e]" style={{ width: `${upstreamShare}%` }} />
                  <div className="h-full flex-1 rounded-r-full bg-[#1f7a4d]" />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
                  <span>Tedarikçi %{formatNumber(upstreamShare)}</span>
                  <span>Kendi %{formatNumber(100 - upstreamShare)}</span>
                </div>
              </div>
              {qtyTotal > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Bu faturanın karbon yoğunluğu:</span>
                  <span className="tabular font-medium">{formatNumber(intensity)} kg CO₂e/t</span>
                  <GradeBadge score={scoreFromIntensity(intensity)} size="sm" />
                </div>
              )}
              <FactorNote />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <div className="space-y-3 lg:sticky lg:top-[calc(var(--banner-h)+4.5rem)]">
            <p className="text-sm font-semibold text-brand-dark">e-Fatura önizleme</p>
            <InvoicePreview
              draft
              no={invoiceNo(seq)}
              uuid="ETTN-gonderimde-uretilir"
              date={DEMO_TODAY}
              dueDays={draft.dueDays}
              customer={customer}
              lines={lines}
              totals={totals}
            />
            <Button size="lg" className="h-12 w-full text-base" onClick={send} disabled={lines.length === 0}>
              <Send /> Faturayı gönder
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              Prototip: fatura GİB’e iletilmez, yalnızca bu tarayıcıda saklanır.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
