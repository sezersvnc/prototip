"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, ChartPie, Globe, Network } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART, ChartCard, ChartTooltip, LegendList, axisTick, type SeriesDef } from "@/components/charts/chart-kit";
import { DataStatusBadge, GradeBadge } from "@/components/shared/badges";
import { DemoNote } from "@/components/shared/demo-note";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cbamSummary } from "@/lib/carbon";
import { formatEUR, formatNumber, formatPercent } from "@/lib/format";
import { CBAM_PRICE_EUR, EXPORT_PRODUCTS, SCOPE3_CATEGORIES } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";

const SERIES: SeriesDef[] = [
  { key: "real", label: "Gerçek veri (tedarikçi e-faturası)", color: CHART.green },
  { key: "estimated", label: "Tahmin (harcama bazlı / varsayılan)", color: CHART.amber },
];

const DATA = SCOPE3_CATEGORIES.map((c) => ({ ...c, total: c.real + c.estimated }));
const TOTAL = DATA.reduce((s, c) => s + c.total, 0);
const REAL = DATA.reduce((s, c) => s + c.real, 0);
const REAL_PCT = (REAL / TOTAL) * 100;
const CBAM = cbamSummary(EXPORT_PRODUCTS, CBAM_PRICE_EUR);

export function Scope3View() {
  const suppliers = useAppStore((s) => s.suppliers);
  const verified = suppliers.filter((s) => s.status === "dogrulanmis").length;
  const top = [...suppliers].sort((a, b) => b.carbonT - a.carbonT).slice(0, 5);

  return (
    <>
      <PageHeader
        title="Kapsam 3 özeti"
        description="Tedarik zincirinden gelen karbon (Kategori 1: satın alınan mallar, Kategori 4: nakliye) · 2026"
        actions={
          <Button asChild>
            <Link href="/ihracatci/skdm-raporu">
              <Globe /> SKDM raporu
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tedarik zincirinden gelen karbon"
          icon={ChartPie}
          value={`${formatNumber(TOTAL)} t CO₂e`}
          sub="2026 yılı toplamı"
        />
        <StatCard label="Gerçek veri oranı" icon={BadgeCheck} accent value={formatPercent(REAL_PCT, 0)}>
          <div className="mt-1 flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-white/20" role="img" aria-label={`Gerçek veri ${formatPercent(REAL_PCT, 0)}, tahmin ${formatPercent(100 - REAL_PCT, 0)}`}>
            <div className="h-full rounded-l-full bg-white" style={{ width: `${REAL_PCT}%` }} />
            <div className="h-full flex-1 rounded-r-full bg-amber-300" />
          </div>
          <p className="text-xs text-white/75">
            Gerçek {formatNumber(REAL)} t · Tahmin {formatNumber(TOTAL - REAL)} t
          </p>
        </StatCard>
        <StatCard
          label="Doğrulanmış tedarikçi"
          icon={Network}
          value={`${verified} / ${suppliers.length}`}
          sub={
            <Link href="/ihracatci/tedarikciler" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
              Tedarikçi ağı <ArrowRight className="size-3" />
            </Link>
          }
        />
        <StatCard
          label="SKDM: gerçek veriyle tahmini tasarruf"
          icon={Globe}
          value={formatEUR(CBAM.savingEUR)}
          sub={`${formatNumber(CBAM.avoidedKg / 1000, 1)} t daha az beyan · ${CBAM_PRICE_EUR} €/t varsayımı`}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Kategori bazlı Kapsam 3"
          description="t CO₂e · gerçek veri ile tahmin oranı"
          legend={<LegendList series={SERIES} />}
          chart={
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DATA} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }} barCategoryGap="22%">
                  <CartesianGrid horizontal={false} stroke={CHART.grid} />
                  <XAxis type="number" tick={axisTick} tickLine={false} axisLine={{ stroke: CHART.axis }} tickFormatter={(v: number) => formatNumber(v)} />
                  <YAxis type="category" dataKey="category" width={150} tick={{ ...axisTick, fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(15,59,38,0.05)" }}
                    content={(p) => (
                      <ChartTooltip
                        {...p}
                        series={SERIES}
                        format={(v) => `${formatNumber(v)} t`}
                        footer={(v) => {
                          const t = (v.real ?? 0) + (v.estimated ?? 0);
                          return (
                            <p className="flex justify-between gap-4 font-medium">
                              <span>Gerçek veri payı</span>
                              <span className="tabular">{formatPercent(t ? ((v.real ?? 0) / t) * 100 : 0, 0)}</span>
                            </p>
                          );
                        }}
                      />
                    )}
                  />
                  <Bar dataKey="real" stackId="s" fill={CHART.green} stroke="#fff" strokeWidth={2} maxBarSize={26} />
                  <Bar dataKey="estimated" stackId="s" fill={CHART.amber} stroke="#fff" strokeWidth={2} radius={[0, 4, 4, 0]} maxBarSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          }
          table={
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Gerçek (t)</TableHead>
                  <TableHead className="text-right">Tahmin (t)</TableHead>
                  <TableHead className="text-right">Toplam (t)</TableHead>
                  <TableHead className="text-right">Gerçek payı</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular">
                {DATA.map((c) => (
                  <TableRow key={c.category}>
                    <TableCell>{c.category}</TableCell>
                    <TableCell className="text-right">{formatNumber(c.real)}</TableCell>
                    <TableCell className="text-right">{formatNumber(c.estimated)}</TableCell>
                    <TableCell className="text-right font-medium">{formatNumber(c.total)}</TableCell>
                    <TableCell className="text-right">{formatPercent((c.real / c.total) * 100, 0)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          }
        />

        <Card>
          <CardHeader>
            <CardTitle>En büyük karbon kaynakları</CardTitle>
            <CardDescription>Tedarikçi bazında yıllık devralınan karbon</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {top.map((s) => (
                <li key={s.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium">{s.name}</span>
                    <span className="tabular shrink-0 text-muted-foreground">{formatNumber(s.carbonT)} t</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${(s.carbonT / top[0].carbonT) * 100}%` }} />
                  </div>
                  <div className="flex items-center gap-2">
                    <GradeBadge score={s.score} size="sm" />
                    <DataStatusBadge status={s.status} />
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      <DemoNote className="mt-4">
        Tahmini değerler, karbon verisi göndermeyen tedarikçiler için harcama bazlı ve sektör varsayılanı
        yöntemlerle hesaplanır. Tedarikçiler platforma katıldıkça gerçek veri oranı artar.
      </DemoNote>
    </>
  );
}
