"use client";

import Link from "next/link";
import { ArrowRight, Factory, FilePlus, HandCoins, Leaf, ShieldCheck, TriangleExclamationPoint } from "lucide-react";
import { KobiTrendChart } from "@/components/kobi/kobi-trend-chart";
import { FinancingBadge, GradeBadge, VerificationBadge } from "@/components/shared/badges";
import { GradeScale } from "@/components/shared/grade-scale";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useKobiAlerts } from "@/hooks/use-kobi-alerts";
import { gradeLabel, kobiCurrentCard } from "@/lib/carbon";
import { formatMonth, formatNumber, formatTL, formatTon, formatDate } from "@/lib/format";
import { kobiInvoiceQuote } from "@/lib/invoice";
import { KOBI_PAST_SAVINGS_TL, SECTOR_BENCHMARK_KG_PER_T } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";

const CARD = kobiCurrentCard();

export function KobiDashboard() {
  const invoices = useAppStore((s) => s.issuedInvoices);
  const { open, openCount } = useKobiAlerts();
  const financed = invoices.filter((i) => i.financing === "onaylandi");
  const savings = KOBI_PAST_SAVINGS_TL + financed.reduce((s, i) => s + kobiInvoiceQuote(i).saving, 0);
  const firstAlert = open.find((a) => a.severity === "uyari");

  return (
    <>
      <PageHeader
        title="Gösterge paneli"
        description={`${formatMonth(CARD.month)} · Karbon karnesi, finansman tasarrufu ve aylık karbon akışınız`}
        actions={
          <Button asChild>
            <Link href="/kobi/fatura-kes">
              <FilePlus /> Fatura kes
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Bu ayki toplam karbon"
          icon={Factory}
          value={formatTon(CARD.totalKg)}
          sub={`Kendi ${formatTon(CARD.ownKg, 1, false)} t · Tedarikçiden ${formatTon(CARD.supplierKg, 1, false)} t`}
        />
        <StatCard
          label="Karbon karnesi"
          icon={Leaf}
          value={<GradeBadge score={CARD.score} size="lg" />}
          sub={`${gradeLabel(CARD.grade)} · ${formatNumber(CARD.intensity)} kg CO₂e/t (sektör ort. ${formatNumber(SECTOR_BENCHMARK_KG_PER_T)})`}
        />
        <StatCard
          label="Finansmanda sağlanan tasarruf"
          icon={HandCoins}
          accent
          value={formatTL(savings)}
          sub={`2026 · ${financed.length + 2} finansmanda yeşil iskonto`}
        />
        <StatCard
          label="Doğrulama"
          icon={ShieldCheck}
          value={openCount > 0 ? `${openCount} açık uyarı` : "Sorun yok"}
          sub={
            <Link href="/kobi/dogrulama" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
              Uyarıları incele <ArrowRight className="size-3" />
            </Link>
          }
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <KobiTrendChart className="xl:col-span-2" />
        <Card>
          <CardHeader>
            <CardTitle>Karne → iskonto</CardTitle>
            <CardDescription>
              Ürün başına karbonunuz sektör ortalamasıyla kıyaslanır. Doğrulanmış verilerde karne notu, erken ödeme
              iskontosunu düşürür.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GradeScale current={CARD.grade} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Son kesilen faturalar</CardTitle>
            <CardDescription>Her faturada karbon bilgisi müşterinize devredilir</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {invoices.slice(0, 4).map((inv) => (
                <li key={inv.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{inv.customerName}</p>
                    <p className="tabular text-xs text-muted-foreground">
                      {inv.no} · {formatDate(inv.date)} · {formatTL(inv.total)}
                    </p>
                  </div>
                  <span className="tabular text-sm font-semibold text-brand-dark">{formatTon(inv.carbonKg)}</span>
                  <div className="flex gap-1">
                    <VerificationBadge status={inv.verification} />
                    <FinancingBadge status={inv.financing} />
                  </div>
                </li>
              ))}
            </ul>
            <Button variant="link" asChild className="mt-1 px-0">
              <Link href="/kobi/kesilen-faturalar">
                Tüm faturalar <ArrowRight />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-amber-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TriangleExclamationPoint className="size-4 text-amber-600" /> Yapay zekâ doğrulaması
            </CardTitle>
            <CardDescription>Beyanlarınız enerji ve hammadde faturalarınızla karşılaştırılır</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {firstAlert ? (
              <div className="rounded-lg bg-amber-50 p-3 text-sm ring-1 ring-amber-200">
                <p className="font-medium text-amber-950">{firstAlert.title}</p>
                <p className="mt-1 text-amber-950/80">{firstAlert.message}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Açık uyarınız yok.</p>
            )}
            <Button variant="outline" asChild>
              <Link href="/kobi/dogrulama">
                Tüm kontroller <ArrowRight />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
