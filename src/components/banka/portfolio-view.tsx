"use client";

import { Briefcase, Factory, Gauge, Leaf } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART, ChartCard, ChartTooltip, LegendList, axisTick, type SeriesDef } from "@/components/charts/chart-kit";
import { GradeBadge } from "@/components/shared/badges";
import { DemoNote } from "@/components/shared/demo-note";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { GRADE_THRESHOLDS, gradeFromScore } from "@/lib/carbon";
import { formatMonth, formatNumber, formatPercent, formatTL, monthName } from "@/lib/format";
import { BANK_PORTFOLIO_HISTORY, type Grade, type PortfolioItem } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";

const MONTH_SERIES: SeriesDef[] = [
  { key: "green", label: "A–B karne", color: CHART.green },
  { key: "other", label: "C–E karne", color: CHART.amber },
];
const GRADE_SERIES: SeriesDef[] = [{ key: "amount", label: "Finanse edilen tutar", color: CHART.green }];

const mn = (v: number) => `${formatNumber(v / 1_000_000, 2)} mn TL`;
const isGreen = (score: number) => ["A", "B"].includes(gradeFromScore(score));

export function PortfolioView() {
  const applications = useAppStore((s) => s.applications);

  const items: PortfolioItem[] = [
    ...BANK_PORTFOLIO_HISTORY,
    ...applications
      .filter((a) => a.status === "onaylandi")
      .map((a) => ({
        id: a.id,
        month: a.date.slice(0, 7),
        companyName: a.companyName,
        amount: a.amount,
        score: a.score,
        carbonKg: a.carbonKg,
      })),
  ];

  const total = items.reduce((s, i) => s + i.amount, 0);
  const avgScore = Math.round(items.reduce((s, i) => s + i.score * i.amount, 0) / total);
  const emissionsT = items.reduce((s, i) => s + i.carbonKg, 0) / 1000;
  const greenShare = (items.filter((i) => isGreen(i.score)).reduce((s, i) => s + i.amount, 0) / total) * 100;

  const byMonth = Array.from(new Set(items.map((i) => i.month)))
    .sort()
    .map((m) => {
      const rows = items.filter((i) => i.month === m);
      return {
        month: m,
        label: monthName(m).slice(0, 3),
        green: rows.filter((r) => isGreen(r.score)).reduce((s, r) => s + r.amount, 0),
        other: rows.filter((r) => !isGreen(r.score)).reduce((s, r) => s + r.amount, 0),
        emissions: rows.reduce((s, r) => s + r.carbonKg, 0) / 1000,
      };
    });

  const byGrade = GRADE_THRESHOLDS.map((t) => {
    const rows = items.filter((i) => gradeFromScore(i.score) === t.grade);
    return {
      grade: t.grade as Grade,
      amount: rows.reduce((s, r) => s + r.amount, 0),
      count: rows.length,
      emissions: rows.reduce((s, r) => s + r.carbonKg, 0) / 1000,
    };
  });

  const recent = [...items].sort((a, b) => b.month.localeCompare(a.month)).slice(0, 8);

  return (
    <>
      <PageHeader title="Portföy" description="Finanse edilen faturalar · Temmuz–Aralık 2026 · Örnek Bank yeşil tedarik zinciri finansmanı" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Finanse edilen toplam tutar" icon={Briefcase} value={formatTL(total, 0)} sub={`${items.length} fatura`} />
        <StatCard
          label="Ortalama karbon skoru"
          icon={Gauge}
          value={<GradeBadge score={avgScore} size="lg" />}
          sub="Tutar ağırlıklı"
        />
        <StatCard
          label="Finanse edilen emisyonlar"
          icon={Factory}
          value={`${formatNumber(emissionsT, 1)} t CO₂e`}
          sub={`${formatNumber((emissionsT * 1000) / (total / 1000), 1)} kg CO₂e / 1.000 TL`}
        />
        <StatCard label="Yeşil portföy payı (A–B)" icon={Leaf} accent value={formatPercent(greenShare, 0)} sub="Tutar bazında" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <ChartCard
          title="Aylık finansman hacmi"
          description="Karne notuna göre, milyon TL"
          legend={<LegendList series={MONTH_SERIES} />}
          chart={
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byMonth} margin={{ top: 8, right: 4, left: -8, bottom: 0 }} barCategoryGap="30%">
                  <CartesianGrid vertical={false} stroke={CHART.grid} />
                  <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: CHART.axis }} />
                  <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={(v: number) => formatNumber(v / 1_000_000, 1)} />
                  <Tooltip
                    cursor={{ fill: "rgba(15,59,38,0.05)" }}
                    content={(p) => (
                      <ChartTooltip
                        {...p}
                        series={MONTH_SERIES}
                        format={mn}
                        title={(l) => {
                          const r = byMonth.find((d) => d.label === l);
                          return r ? formatMonth(r.month) : l;
                        }}
                        footer={(v) => (
                          <p className="flex justify-between gap-4 font-medium">
                            <span>Toplam</span>
                            <span className="tabular">{mn((v.green ?? 0) + (v.other ?? 0))}</span>
                          </p>
                        )}
                      />
                    )}
                  />
                  <Bar dataKey="green" stackId="m" fill={CHART.green} stroke="#fff" strokeWidth={2} maxBarSize={44} />
                  <Bar dataKey="other" stackId="m" fill={CHART.amber} stroke="#fff" strokeWidth={2} radius={[4, 4, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          }
          table={
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ay</TableHead>
                  <TableHead className="text-right">A–B</TableHead>
                  <TableHead className="text-right">C–E</TableHead>
                  <TableHead className="text-right">Emisyon (t)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular">
                {byMonth.map((m) => (
                  <TableRow key={m.month}>
                    <TableCell>{formatMonth(m.month)}</TableCell>
                    <TableCell className="text-right">{formatTL(m.green, 0)}</TableCell>
                    <TableCell className="text-right">{formatTL(m.other, 0)}</TableCell>
                    <TableCell className="text-right">{formatNumber(m.emissions, 1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          }
        />

        <ChartCard
          title="Karne notuna göre portföy"
          description="Finanse edilen tutar, milyon TL"
          chart={
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byGrade} margin={{ top: 8, right: 4, left: -8, bottom: 0 }} barCategoryGap="30%">
                  <CartesianGrid vertical={false} stroke={CHART.grid} />
                  <XAxis dataKey="grade" tick={{ ...axisTick, fontWeight: 600 }} tickLine={false} axisLine={{ stroke: CHART.axis }} />
                  <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={(v: number) => formatNumber(v / 1_000_000, 1)} />
                  <Tooltip
                    cursor={{ fill: "rgba(15,59,38,0.05)" }}
                    content={(p) => (
                      <ChartTooltip
                        {...p}
                        series={GRADE_SERIES}
                        format={mn}
                        title={(l) => `${l} karne`}
                        footer={() => {
                          const r = byGrade.find((g) => g.grade === p.label);
                          return r ? (
                            <p className="tabular text-muted-foreground">
                              {r.count} fatura · {formatNumber(r.emissions, 1)} t CO₂e
                            </p>
                          ) : null;
                        }}
                      />
                    )}
                  />
                  <Bar dataKey="amount" fill={CHART.green} radius={[4, 4, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          }
          table={
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Karne</TableHead>
                  <TableHead className="text-right">Fatura</TableHead>
                  <TableHead className="text-right">Tutar</TableHead>
                  <TableHead className="text-right">Emisyon (t)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular">
                {byGrade.map((g) => (
                  <TableRow key={g.grade}>
                    <TableCell>
                      <GradeBadge grade={g.grade} size="sm" showScore={false} />
                    </TableCell>
                    <TableCell className="text-right">{g.count}</TableCell>
                    <TableCell className="text-right">{formatTL(g.amount, 0)}</TableCell>
                    <TableCell className="text-right">{formatNumber(g.emissions, 1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          }
        />
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Son finanse edilen faturalar</CardTitle>
          <CardDescription>Onaylanan başvurular portföye otomatik eklenir</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dönem</TableHead>
                <TableHead>Firma</TableHead>
                <TableHead>Karne</TableHead>
                <TableHead className="text-right">Tutar</TableHead>
                <TableHead className="text-right">Finanse edilen emisyon</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((i) => (
                <TableRow key={i.id}>
                  <TableCell className="whitespace-nowrap">{formatMonth(i.month)}</TableCell>
                  <TableCell className="font-medium">{i.companyName}</TableCell>
                  <TableCell>
                    <GradeBadge score={i.score} size="sm" />
                  </TableCell>
                  <TableCell className="tabular text-right whitespace-nowrap">{formatTL(i.amount, 0)}</TableCell>
                  <TableCell className="tabular text-right whitespace-nowrap">{formatNumber(i.carbonKg / 1000, 2)} t CO₂e</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <DemoNote className="mt-3">
            Finanse edilen emisyonlar, finanse edilen faturalardaki ürünlerin gömülü karbonunun toplamıdır
            (sadeleştirilmiş gösterim).
          </DemoNote>
        </CardContent>
      </Card>
    </>
  );
}
