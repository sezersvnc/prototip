"use client";

import { useState, type ReactNode } from "react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Dataviz doğrulayıcısından geçmiş grafik renkleri (açık yüzey) */
export const CHART = {
  green: "#1f7a4d",
  amber: "#c27c0e",
  blue: "#257de0",
  grid: "#e7e7e7",
  axis: "#c2c2c2",
  ink2: "#666666",
};

export const axisTick = { fill: CHART.ink2, fontSize: 12 };

export interface SeriesDef {
  key: string;
  label: string;
  color: string;
}

export function LegendList({ series, className }: { series: SeriesDef[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground", className)}>
      {series.map((s) => (
        <li key={s.key} className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

/** Recharts'ın tooltip içeriğine verdiği alanların ihtiyaç duyduğumuz kısmı */
interface TooltipLikeProps {
  active?: boolean;
  payload?: ReadonlyArray<{ dataKey?: unknown; value?: unknown }>;
  label?: unknown;
}

/** Türkçe biçimli, yüzey renginde tooltip */
export function ChartTooltip({
  active,
  payload,
  label,
  series,
  format,
  title,
  footer,
}: TooltipLikeProps & {
  series: SeriesDef[];
  format: (v: number) => string;
  title?: (label: string) => string;
  footer?: (values: Record<string, number>) => ReactNode;
}) {
  if (!active || !payload?.length) return null;
  const values: Record<string, number> = {};
  for (const p of payload) values[String(p.dataKey)] = Number(p.value ?? 0);
  return (
    <div className="min-w-44 rounded-lg border bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1.5 font-semibold text-foreground">{title ? title(String(label)) : String(label)}</p>
      <ul className="space-y-1">
        {series
          .filter((s) => s.key in values)
          .map((s) => (
            <li key={s.key} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden />
                {s.label}
              </span>
              <span className="tabular font-medium text-foreground">{format(values[s.key])}</span>
            </li>
          ))}
      </ul>
      {footer && <div className="mt-1.5 border-t pt-1.5">{footer(values)}</div>}
    </div>
  );
}

/** Grafik + erişilebilir tablo görünümü arasında geçiş yapan kart */
export function ChartCard({
  title,
  description,
  legend,
  chart,
  table,
  className,
  ...rest
}: {
  title: string;
  description?: ReactNode;
  legend?: ReactNode;
  chart: ReactNode;
  table: ReactNode;
  className?: string;
} & Omit<React.ComponentProps<"div">, "children" | "title">) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <Card className={className} {...rest}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        <CardAction>
          <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs" role="group" aria-label="Görünüm">
            {(["chart", "table"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  view === v ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {v === "chart" ? "Grafik" : "Tablo"}
              </button>
            ))}
          </div>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {view === "chart" ? (
          <>
            {legend}
            {chart}
          </>
        ) : (
          table
        )}
      </CardContent>
    </Card>
  );
}
