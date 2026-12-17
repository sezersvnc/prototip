"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART, ChartCard, ChartTooltip, LegendList, axisTick, type SeriesDef } from "@/components/charts/chart-kit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { kobiMonthlySeries } from "@/lib/carbon";
import { formatMonth, formatNumber } from "@/lib/format";

const SERIES: SeriesDef[] = [
  { key: "own", label: "Kendi üretim (enerji faturaları)", color: CHART.green },
  { key: "supplier", label: "Tedarikçiden gelen (hammadde)", color: CHART.amber },
];

const DATA = kobiMonthlySeries();

export function KobiTrendChart({ className }: { className?: string }) {
  return (
    <ChartCard
      className={className}
      title="Aylık karbon trendi"
      description="2026 · t CO₂e · Haziran'da çatı GES devreye girdi"
      legend={<LegendList series={SERIES} />}
      chart={
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={DATA} margin={{ top: 8, right: 4, left: -12, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: CHART.axis }} />
              <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={(v: number) => formatNumber(v)} />
              <Tooltip
                cursor={{ fill: "rgba(15,59,38,0.05)" }}
                content={(p) => (
                  <ChartTooltip
                    {...p}
                    series={SERIES}
                    format={(v) => `${formatNumber(v, 1)} t`}
                    title={(l) => {
                      const row = DATA.find((d) => d.label === l);
                      return row ? formatMonth(row.month) : l;
                    }}
                    footer={(v) => (
                      <p className="flex justify-between gap-4 font-medium">
                        <span>Toplam</span>
                        <span className="tabular">{formatNumber((v.own ?? 0) + (v.supplier ?? 0), 1)} t CO₂e</span>
                      </p>
                    )}
                  />
                )}
              />
              <Bar dataKey="own" stackId="c" fill={CHART.green} stroke="#fff" strokeWidth={2} maxBarSize={36} />
              <Bar
                dataKey="supplier"
                stackId="c"
                fill={CHART.amber}
                stroke="#fff"
                strokeWidth={2}
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
      table={
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ay</TableHead>
              <TableHead className="text-right">Kendi (t)</TableHead>
              <TableHead className="text-right">Tedarikçi (t)</TableHead>
              <TableHead className="text-right">Toplam (t)</TableHead>
              <TableHead className="text-right">kg CO₂e / t ürün</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular">
            {DATA.map((d) => (
              <TableRow key={d.month}>
                <TableCell>{formatMonth(d.month)}</TableCell>
                <TableCell className="text-right">{formatNumber(d.own, 1)}</TableCell>
                <TableCell className="text-right">{formatNumber(d.supplier, 1)}</TableCell>
                <TableCell className="text-right font-medium">{formatNumber(d.own + d.supplier, 1)}</TableCell>
                <TableCell className="text-right">{formatNumber(d.intensity)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      }
    />
  );
}
