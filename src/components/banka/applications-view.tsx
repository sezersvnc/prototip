"use client";

import { Check, Clock, Leaf, X } from "lucide-react";
import { toast } from "sonner";
import { ApplicationBadge, GradeBadge, StatusPill } from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { financingQuote } from "@/lib/carbon";
import { formatDate, formatPercent, formatTL, formatTon } from "@/lib/format";
import { STANDARD_ANNUAL_RATE } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useAppStore, type BankApplication } from "@/store/app-store";

function quoteOf(a: BankApplication) {
  return financingQuote({ amount: a.amount, days: a.dueDays, score: a.score, verified: a.verified });
}

const ORDER = { beklemede: 0, onaylandi: 1, reddedildi: 2 } as const;

export function ApplicationsView() {
  const applications = useAppStore((s) => s.applications);
  const decide = useAppStore((s) => s.decideApplication);

  const sorted = [...applications].sort(
    (a, b) => ORDER[a.status] - ORDER[b.status] || Number(!!b.isDemo) - Number(!!a.isDemo) || b.date.localeCompare(a.date),
  );
  const pending = applications.filter((a) => a.status === "beklemede");
  const approved = applications.filter((a) => a.status === "onaylandi");
  const greenSaving = approved.reduce((s, a) => s + quoteOf(a).saving, 0);

  const act = (a: BankApplication, decision: "onaylandi" | "reddedildi") => {
    decide(a.id, decision);
    const q = quoteOf(a);
    if (decision === "onaylandi") {
      toast.success(`${a.companyName} finansmanı onaylandı`, {
        description: `${formatTL(a.amount)} · ${formatPercent(q.greenRate, 2)} iskonto · müşteriye ${formatTL(q.saving)} yeşil indirim`,
      });
    } else {
      toast.info(`${a.companyName} başvurusu reddedildi`);
    }
  };

  return (
    <>
      <PageHeader
        title="Finansman başvuruları"
        description={`Fatura finansmanı (erken ödeme) talepleri · standart yıllık iskonto ${formatPercent(STANDARD_ANNUAL_RATE)}, doğrulanmış karbon karnesine göre 0,5–3 puan indirim`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Bekleyen başvuru"
          icon={Clock}
          value={pending.length}
          sub={formatTL(pending.reduce((s, a) => s + a.amount, 0))}
        />
        <StatCard
          label="Onaylanan (Aralık)"
          icon={Check}
          value={approved.length}
          sub={formatTL(approved.reduce((s, a) => s + a.amount, 0))}
        />
        <StatCard
          label="Müşterilere sağlanan yeşil indirim"
          icon={Leaf}
          accent
          value={formatTL(greenSaving)}
          sub="Onaylanan başvurularda"
        />
      </div>

      {/* Masaüstü: tablo */}
      <Card className="mt-4 hidden md:flex">
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Firma / fatura</TableHead>
                <TableHead className="text-right">Tutar</TableHead>
                <TableHead>Vade</TableHead>
                <TableHead>Karbon karnesi</TableHead>
                <TableHead>Doğrulama</TableHead>
                <TableHead className="text-right">Önerilen iskonto</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead className="text-right">Karar</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((a) => {
                const q = quoteOf(a);
                return (
                  <TableRow key={a.id} data-demo-id={a.isDemo ? "basvuru-demo" : undefined}>
                    <TableCell className="min-w-52">
                      <p className="font-medium">{a.companyName}</p>
                      <p className="tabular font-mono text-xs text-muted-foreground">{a.invoiceNo}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(a.date)} · {formatTon(a.carbonKg)}
                      </p>
                    </TableCell>
                    <TableCell className="tabular text-right whitespace-nowrap">{formatTL(a.amount)}</TableCell>
                    <TableCell className="tabular whitespace-nowrap">{a.dueDays} gün</TableCell>
                    <TableCell>
                      <GradeBadge score={a.score} />
                    </TableCell>
                    <TableCell>
                      {a.verified ? <StatusPill tone="good">Doğrulanmış</StatusPill> : <StatusPill tone="warn">Doğrulanmamış</StatusPill>}
                    </TableCell>
                    <TableCell className="tabular text-right whitespace-nowrap">
                      <RateCell standard={q.standardRate} green={q.greenRate} saving={q.saving} />
                    </TableCell>
                    <TableCell>
                      <ApplicationBadge status={a.status} />
                    </TableCell>
                    <TableCell>
                      <Decision status={a.status} onApprove={() => act(a, "onaylandi")} onReject={() => act(a, "reddedildi")} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Telefon: kartlar */}
      <div className="mt-4 space-y-3 md:hidden">
        {sorted.map((a) => {
          const q = quoteOf(a);
          return (
            <Card key={a.id} data-demo-id={a.isDemo ? "basvuru-demo" : undefined} className="gap-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium">{a.companyName}</p>
                  <p className="tabular font-mono text-xs text-muted-foreground">{a.invoiceNo}</p>
                </div>
                <ApplicationBadge status={a.status} />
              </div>
              <div className="tabular grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-muted-foreground">Tutar · vade</p>
                  <p className="font-medium">
                    {formatTL(a.amount, 0)} · {a.dueDays} gün
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Önerilen iskonto</p>
                  <RateCell standard={q.standardRate} green={q.greenRate} saving={q.saving} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <GradeBadge score={a.score} size="sm" />
                {a.verified ? <StatusPill tone="good">Doğrulanmış</StatusPill> : <StatusPill tone="warn">Doğrulanmamış</StatusPill>}
                <span className="text-xs text-muted-foreground">{formatTon(a.carbonKg)}</span>
              </div>
              <Decision status={a.status} onApprove={() => act(a, "onaylandi")} onReject={() => act(a, "reddedildi")} wide />
            </Card>
          );
        })}
      </div>
    </>
  );
}

function RateCell({ standard, green, saving }: { standard: number; green: number; saving: number }) {
  if (green === standard) {
    return <span className="text-sm">{formatPercent(standard, 2)}</span>;
  }
  return (
    <span className="inline-flex flex-col items-end text-sm">
      <span>
        <span className="text-xs text-muted-foreground line-through">{formatPercent(standard, 2)}</span>{" "}
        <span className="font-semibold text-emerald-700">{formatPercent(green, 2)}</span>
      </span>
      <span className="text-[11px] text-muted-foreground">−{formatTL(saving, 0)} müşteriye</span>
    </span>
  );
}

function Decision({
  status,
  onApprove,
  onReject,
  wide,
}: {
  status: BankApplication["status"];
  onApprove: () => void;
  onReject: () => void;
  wide?: boolean;
}) {
  if (status !== "beklemede") {
    return <p className={cn("text-xs text-muted-foreground", !wide && "text-right")}>Karar verildi</p>;
  }
  return (
    <div className={cn("flex gap-1.5", wide ? "w-full" : "justify-end")}>
      <Button size="sm" variant="outline" onClick={onReject} className={cn(wide && "flex-1")}>
        <X /> Reddet
      </Button>
      <Button size="sm" onClick={onApprove} className={cn(wide && "flex-1")}>
        <Check /> Onayla
      </Button>
    </div>
  );
}
