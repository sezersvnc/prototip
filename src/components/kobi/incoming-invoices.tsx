"use client";

import { useState } from "react";
import { Factory, Flame, Fuel, Package, Zap, type LucideIcon } from "lucide-react";
import { FactorNote } from "@/components/shared/demo-note";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusPill } from "@/components/shared/badges";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { incomingInvoiceCarbon } from "@/lib/carbon";
import { formatDate, formatKg, formatNumber, formatTL, formatTon, formatMonth } from "@/lib/format";
import { DEMO_MONTH, KOBI_INCOMING_INVOICES, type IncomingKind } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const KIND: Record<IncomingKind, { label: string; icon: LucideIcon }> = {
  elektrik: { label: "Elektrik", icon: Zap },
  dogalgaz: { label: "Doğalgaz", icon: Flame },
  mazot: { label: "Mazot", icon: Fuel },
  hammadde: { label: "Hammadde", icon: Package },
};

type Filter = "tumu" | "enerji" | "hammadde";

const ROWS = KOBI_INCOMING_INVOICES.map((inv) => ({ inv, carbon: incomingInvoiceCarbon(inv) }));
const OWN = ROWS.filter((r) => r.inv.kind !== "hammadde").reduce((s, r) => s + r.carbon.kg, 0);
const SUPPLIER = ROWS.filter((r) => r.inv.kind === "hammadde").reduce((s, r) => s + r.carbon.kg, 0);
const ESTIMATED = ROWS.filter((r) => r.carbon.source === "varsayilan").reduce((s, r) => s + r.carbon.kg, 0);

export function IncomingInvoices() {
  const [filter, setFilter] = useState<Filter>("tumu");
  const rows = ROWS.filter((r) =>
    filter === "tumu" ? true : filter === "hammadde" ? r.inv.kind === "hammadde" : r.inv.kind !== "hammadde",
  );

  return (
    <>
      <PageHeader
        title="Gelen faturalar"
        description={`${formatMonth(DEMO_MONTH)} · Kendi karbonunuz enerji faturalarından (miktar × emisyon faktörü) otomatik hesaplanır; hammadde faturalarıyla tedarikçinizin karbonu size devredilir.`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Kendi üretim karbonu (enerji)" icon={Factory} value={formatTon(OWN)} sub="Elektrik + doğalgaz + mazot" />
        <StatCard
          label="Tedarikçiden gelen karbon"
          icon={Package}
          value={formatTon(SUPPLIER)}
          sub={`${formatTon(SUPPLIER - ESTIMATED)} e-faturadan · ${formatTon(ESTIMATED)} varsayılan`}
        />
        <StatCard label="Bu ay toplam" value={formatTon(OWN + SUPPLIER)} accent sub={`${ROWS.length} gelen fatura`} />
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Fatura listesi</CardTitle>
          <CardDescription>Her satırda faaliyet miktarı, emisyon faktörü ve hesaplanan karbon</CardDescription>
          <CardAction>
            <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs" role="group" aria-label="Filtre">
              {(
                [
                  ["tumu", "Tümü"],
                  ["enerji", "Enerji"],
                  ["hammadde", "Hammadde"],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={filter === k}
                  onClick={() => setFilter(k)}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-medium",
                    filter === k ? "bg-white shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tarih</TableHead>
                <TableHead>Tedarikçi / fatura</TableHead>
                <TableHead>Tür</TableHead>
                <TableHead className="text-right">Miktar</TableHead>
                <TableHead>Emisyon faktörü</TableHead>
                <TableHead className="text-right">Hesaplanan karbon</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ inv, carbon }) => {
                const k = KIND[inv.kind];
                const Icon = k.icon;
                return (
                  <TableRow key={inv.id} data-demo-id={inv.demoId}>
                    <TableCell className="tabular text-muted-foreground">{formatDate(inv.date)}</TableCell>
                    <TableCell className="min-w-56">
                      <p className="font-medium">{inv.supplier}</p>
                      <p className="tabular text-xs text-muted-foreground">
                        {inv.no} · {formatTL(inv.amountTL, 0)}
                      </p>
                      <p className="text-xs text-muted-foreground">{inv.description}</p>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5">
                        <Icon className="size-4 text-brand" aria-hidden /> {k.label}
                      </span>
                    </TableCell>
                    <TableCell className="tabular text-right whitespace-nowrap">
                      {formatNumber(inv.quantity)} {inv.unit}
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="whitespace-nowrap">{carbon.factorLabel}</p>
                      {carbon.source === "tedarikci" && (
                        <StatusPill tone="warn" className="mt-1">
                          Tedarikçiden gelen karbon
                        </StatusPill>
                      )}
                      {carbon.source === "varsayilan" && (
                        <StatusPill tone="neutral" className="mt-1">
                          Tedarikçi verisi yok · tahmini
                        </StatusPill>
                      )}
                    </TableCell>
                    <TableCell className="tabular text-right whitespace-nowrap">
                      <p className="font-semibold text-brand-dark">{formatKg(carbon.kg)}</p>
                      <p className="text-xs text-muted-foreground">{formatTon(carbon.kg, 2)}</p>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <FactorNote className="mt-4" />
        </CardContent>
      </Card>
    </>
  );
}
