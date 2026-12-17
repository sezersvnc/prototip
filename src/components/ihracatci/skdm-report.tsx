"use client";

import { useLayoutEffect } from "react";
import { BadgeCheck, Download, FileText, Globe, Leaf, Printer } from "lucide-react";
import { toast } from "sonner";
import { CHART } from "@/components/charts/chart-kit";
import { DemoNote } from "@/components/shared/demo-note";
import { PageHeader } from "@/components/shared/page-header";
import { StatusPill } from "@/components/shared/badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cbamSummary, chainTotalKg } from "@/lib/carbon";
import { formatDate, formatEUR, formatNumber, formatPercent, formatTon } from "@/lib/format";
import { CBAM_PRICE_EUR, COMPANIES, DEMO_TODAY, EXPORT_PRODUCTS, SKDM_PERIOD, type ExportProduct } from "@/lib/mock-data";
import { useDemoStore } from "@/store/demo-store";

const CBAM = cbamSummary(EXPORT_PRODUCTS, CBAM_PRICE_EUR);

function realShare(p: ExportProduct) {
  const total = chainTotalKg(p);
  const real = p.tree.reduce((s, n) => s + (n.kind === "kendi" || n.status === "dogrulanmis" ? n.carbonKg : 0), 0);
  return (real / total) * 100;
}

export function SkdmReport() {
  const reportOpen = useDemoStore((s) => s.reportOpen);
  const setReportOpen = useDemoStore((s) => s.setReportOpen);

  useLayoutEffect(() => () => useDemoStore.getState().setReportOpen(false), []);

  return (
    <>
      <PageHeader
        title="SKDM / AB raporu"
        description={`Ürün bazında gömülü karbon · beyan dönemi ${SKDM_PERIOD} · AB'li alıcı: ${COMPANIES.muller.name}`}
        actions={
          <Button
            size="lg"
            data-demo-id="skdm-rapor-olustur"
            onClick={() => setReportOpen(true)}
            className="bg-amber-400 text-amber-950 hover:bg-amber-300"
          >
            <FileText /> Rapor oluştur
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="bg-brand text-white ring-0 lg:col-span-2">
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/10">
              <Leaf className="size-6 text-amber-300" aria-hidden />
            </span>
            <div className="flex-1">
              <p className="text-sm text-white/80">Gerçek veri sundunuz; varsayılan değere göre tahmini tasarruf:</p>
              <p className="tabular text-3xl font-semibold">{formatEUR(CBAM.savingEUR)}</p>
              <p className="mt-1 text-xs text-white/70">
                Beyan: {formatNumber(CBAM.actualTotalKg / 1000, 1)} t (gerçek) yerine {formatNumber(CBAM.defaultTotalKg / 1000, 1)} t
                (varsayılan) → {formatNumber(CBAM.avoidedKg / 1000, 1)} t × {CBAM_PRICE_EUR} €/t SKDM sertifika fiyatı varsayımı
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">CNC Tezgâhı (EM-CNC 500)</CardTitle>
            <CardDescription>Birim gömülü karbon</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="tabular text-3xl font-semibold text-brand-dark">{formatTon(EXPORT_PRODUCTS[0].actualKgPerUnit)}</p>
            <p className="text-xs text-muted-foreground">1,9 t çelik (Anadolu Çelik) + 0,5 t diğer parçalar ve kendi üretim</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Ürün bazında gömülü karbon</CardTitle>
          <CardDescription>2026 yılında AB’ye ihraç edilen ürünler</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ürün</TableHead>
                <TableHead>CN kodu</TableHead>
                <TableHead className="text-right">AB ihracatı</TableHead>
                <TableHead className="text-right">Birim karbon (gerçek)</TableHead>
                <TableHead className="text-right">Varsayılan değer</TableHead>
                <TableHead className="text-right">Toplam gömülü karbon</TableHead>
                <TableHead>Veri</TableHead>
                <TableHead className="text-right">Tahmini tasarruf</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="tabular">
              {CBAM.rows.map((r) => (
                <TableRow key={r.product.id}>
                  <TableCell className="min-w-44">
                    <p className="font-medium">{r.product.name}</p>
                    <p className="text-xs text-muted-foreground">{r.product.model}</p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{r.product.cn}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    {formatNumber(r.product.annualQty)} {r.product.unit}
                  </TableCell>
                  <TableCell className="text-right font-semibold whitespace-nowrap text-brand-dark">
                    {formatTon(r.product.actualKgPerUnit, 2)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap text-muted-foreground">
                    {formatTon(r.product.defaultKgPerUnit, 2)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">{formatTon(r.actualTotalKg)}</TableCell>
                  <TableCell>
                    <StatusPill tone={realShare(r.product) >= 85 ? "good" : "warn"}>
                      %{formatNumber(realShare(r.product))} gerçek
                    </StatusPill>
                  </TableCell>
                  <TableCell className="text-right font-medium whitespace-nowrap text-emerald-700">
                    {formatEUR(r.savingEUR)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/40 font-semibold">
                <TableCell colSpan={5}>Toplam</TableCell>
                <TableCell className="text-right whitespace-nowrap">{formatTon(CBAM.actualTotalKg)}</TableCell>
                <TableCell />
                <TableCell className="text-right whitespace-nowrap text-emerald-700">{formatEUR(CBAM.savingEUR)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div className="mt-4 space-y-1.5">
            <DemoNote>
              Varsayılan değerler ve {CBAM_PRICE_EUR} €/t sertifika fiyatı demo varsayımıdır. Gerçek uygulamada AB
              Komisyonu&apos;nun yayımladığı varsayılan değerler ve güncel sertifika fiyatı kullanılır.
            </DemoNote>
            <DemoNote>
              Çelik konstrüksiyon parçaları (CN 7308) SKDM kapsamındadır. Makine ürünlerinin (CN 84) kapsama alınması
              AB&apos;nin aşağı akış ürünlerine genişleme planlarına bağlıdır; prototipte gösterim amacıyla dahil
              edilmiştir.
            </DemoNote>
          </div>
        </CardContent>
      </Card>

      <ReportDialog open={reportOpen} onOpenChange={setReportOpen} />
    </>
  );
}

function downloadXml() {
  const rows = CBAM.rows
    .map(
      (r) =>
        `    <Urun cn="${r.product.cn.replace(" ", "")}" ad="${r.product.name}" miktar="${r.product.annualQty}" birim="${r.product.unit}">\n` +
        `      <BirimGomuluEmisyon_tCO2e>${(r.product.actualKgPerUnit / 1000).toFixed(3)}</BirimGomuluEmisyon_tCO2e>\n` +
        `      <ToplamGomuluEmisyon_tCO2e>${(r.actualTotalKg / 1000).toFixed(2)}</ToplamGomuluEmisyon_tCO2e>\n` +
        `      <Yontem>GercekVeri-KatmaKarbonEfaturaZinciri</Yontem>\n` +
        `    </Urun>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- PROTOTİP: Resmi SKDM/CBAM beyannamesi değildir. Tüm veriler kurgusaldır. -->
<SKDMRaporu donem="2026" hazirlanma="${DEMO_TODAY}">
  <Uretici ad="${COMPANIES.egeMakine.name}" ulke="TR" />
  <Alici ad="${COMPANIES.muller.name}" ulke="DE" />
  <Urunler>
${rows}
  </Urunler>
  <Ozet gercekToplam_tCO2e="${(CBAM.actualTotalKg / 1000).toFixed(2)}" varsayilanToplam_tCO2e="${(CBAM.defaultTotalKg / 1000).toFixed(2)}" tahminiTasarruf_EUR="${CBAM.savingEUR.toFixed(0)}" />
</SKDMRaporu>
`;
  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "skdm-raporu-ege-makine-2026-DEMO.xml";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast.success("Rapor indirildi (demo XML)");
}

function ReportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const cnc = EXPORT_PRODUCTS[0];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-4rem)] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="size-4 text-brand" /> SKDM gömülü emisyon raporu (önizleme)
          </DialogTitle>
          <DialogDescription>Tek tıkla oluşturuldu · veriler e-fatura zincirinden otomatik toplandı</DialogDescription>
        </DialogHeader>

        <article className="space-y-4 rounded-xl border bg-white p-4 text-sm sm:p-6">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b pb-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-amber-700 uppercase">Taslak · Prototip</p>
              <h3 className="text-lg font-semibold text-brand-dark">Gömülü Emisyon Raporu – 2026</h3>
            </div>
            <StatusPill tone="good" icon={BadgeCheck}>
              YZ ön kontrolü geçti
            </StatusPill>
          </header>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Üretici / ihracatçı</dt>
              <dd className="font-medium">
                {COMPANIES.egeMakine.name} · {COMPANIES.egeMakine.city}, Türkiye
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">AB’li ithalatçı (SKDM beyan sahibi)</dt>
              <dd className="font-medium">
                {COMPANIES.muller.name} · {COMPANIES.muller.city}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Beyan dönemi</dt>
              <dd className="font-medium">{SKDM_PERIOD}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Hazırlanma tarihi</dt>
              <dd className="font-medium">{formatDate(DEMO_TODAY)}</dd>
            </div>
          </dl>

          <div className="overflow-x-auto">
            <table className="tabular w-full text-xs">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-1.5 pr-3 font-medium">CN</th>
                  <th className="py-1.5 pr-3 font-medium">Ürün</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Miktar</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Birim (t CO₂e)</th>
                  <th className="py-1.5 text-right font-medium">Toplam (t CO₂e)</th>
                </tr>
              </thead>
              <tbody>
                {CBAM.rows.map((r) => (
                  <tr key={r.product.id} className="border-b last:border-0">
                    <td className="py-1.5 pr-3 font-mono">{r.product.cn}</td>
                    <td className="py-1.5 pr-3">{r.product.name}</td>
                    <td className="py-1.5 pr-3 text-right">
                      {formatNumber(r.product.annualQty)} {r.product.unit}
                    </td>
                    <td className="py-1.5 pr-3 text-right">{formatNumber(r.product.actualKgPerUnit / 1000, 2)}</td>
                    <td className="py-1.5 text-right font-medium">{formatNumber(r.actualTotalKg / 1000, 1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <section className="rounded-lg bg-muted/50 p-3">
            <p className="font-medium">Örnek ürün izlenebilirliği: {cnc.name} · {formatTon(cnc.actualKgPerUnit)} / adet</p>
            <ul className="mt-2 space-y-1 text-xs">
              {cnc.tree.map((n) => (
                <li key={n.id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    {n.company} – {n.item}
                    {n.children && (
                      <span className="text-muted-foreground">
                        {" "}
                        (← {n.children.map((c) => `${c.company === n.company ? "kendi" : c.company} ${formatTon(c.carbonKg, 1, false)} t`).join(" + ")})
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: n.kind === "kendi" || n.status === "dogrulanmis" ? CHART.green : CHART.amber }}
                      aria-hidden
                    />
                    <span className="tabular font-medium">{formatTon(n.carbonKg, 2)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Yöntem</p>
              <p className="text-xs">
                Tedarikçi karbonu e-fatura ek belgesinden (ETTN ile izlenebilir), kendi üretim karbonu faaliyet × emisyon
                faktörü ile hesaplandı. Veri vermeyen tedarikçiler için varsayılan değer kullanıldı (
                {formatPercent(100 - realShare(cnc), 0)} pay).
              </p>
            </div>
            <div className="rounded-lg border border-emerald-600/30 bg-emerald-50 p-3">
              <p className="text-xs text-emerald-900/70">Varsayılan değere göre tahmini tasarruf</p>
              <p className="tabular text-xl font-semibold text-emerald-900">{formatEUR(CBAM.savingEUR)}</p>
            </div>
          </section>
          <p className="text-[11px] text-muted-foreground">
            Bu belge prototip amaçlıdır; resmi SKDM beyannamesi yerine geçmez. Tüm firma adları ve değerler kurgusaldır.
          </p>
        </article>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer /> Yazdır
          </Button>
          <Button onClick={downloadXml}>
            <Download /> XML indir (demo)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
