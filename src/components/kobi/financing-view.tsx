"use client";

import Link from "next/link";
import { Clock, HandCoins, Landmark, Leaf, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { FinancingBadge, GradeBadge, VerificationBadge } from "@/components/shared/badges";
import { FinancingComparison } from "@/components/shared/financing-comparison";
import { GradeScale } from "@/components/shared/grade-scale";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { kobiCurrentCard } from "@/lib/carbon";
import { formatDate, formatPercent, formatTL, formatTon } from "@/lib/format";
import { kobiInvoiceQuote } from "@/lib/invoice";
import { KOBI_PAST_SAVINGS_TL, STANDARD_ANNUAL_RATE } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";

const CARD = kobiCurrentCard();

export function FinancingView() {
  const invoices = useAppStore((s) => s.issuedInvoices);
  const requestFinancing = useAppStore((s) => s.requestFinancing);
  const startVerification = useAppStore((s) => s.startVerification);

  const eligible = invoices.filter((i) => i.financing === "yok" || i.financing === "reddedildi");
  const applied = invoices.filter((i) => i.financing !== "yok");
  const approved = invoices.filter((i) => i.financing === "onaylandi");
  const pending = invoices.filter((i) => i.financing === "beklemede");
  const savings = KOBI_PAST_SAVINGS_TL + approved.reduce((s, i) => s + kobiInvoiceQuote(i).saving, 0);

  return (
    <>
      <PageHeader
        title="Finansman"
        description="Kesilen faturalarınızı vadesinden önce Örnek Bank'a iskonto ettirin. Doğrulanmış ve düşük karbonlu faturalar daha düşük iskonto oranıyla finanse edilir."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Karbon karnesi sayesinde tasarruf (2026)" icon={Leaf} accent value={formatTL(savings)} />
        <StatCard
          label="Bankada bekleyen"
          icon={Clock}
          value={`${pending.length} başvuru`}
          sub={formatTL(pending.reduce((s, i) => s + i.total, 0))}
        />
        <StatCard
          label="Finanse edilen (bu liste)"
          icon={Landmark}
          value={formatTL(approved.reduce((s, i) => s + i.total, 0))}
          sub={`${approved.length} fatura`}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Erken ödemeye uygun faturalar</CardTitle>
              <CardDescription>Standart ve karbon karnesine göre indirimli (yeşil) iskonto yan yana</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {eligible.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Tüm faturalarınız için başvuru yapıldı.{" "}
                  <Link href="/kobi/fatura-kes" className="font-medium text-brand hover:underline">
                    Yeni fatura kesin
                  </Link>
                  .
                </p>
              )}
              {eligible.map((inv) => {
                const q = kobiInvoiceQuote(inv);
                return (
                  <div
                    key={inv.id}
                    className="rounded-xl border p-4"
                    data-demo-id={inv.isDemo ? "finansman-demo" : undefined}
                  >
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{inv.customerName}</p>
                        <p className="tabular text-xs text-muted-foreground">
                          {inv.no} · {formatDate(inv.date)} · {formatTon(inv.carbonKg)}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <VerificationBadge status={inv.verification} />
                        {inv.financing === "reddedildi" && <FinancingBadge status="reddedildi" />}
                      </div>
                    </div>
                    <FinancingComparison amount={inv.total} days={inv.dueDays} quote={q} />
                    <div className="mt-3 flex flex-wrap justify-end gap-2">
                      {inv.verification !== "dogrulandi" && (
                        <Button
                          variant="outline"
                          disabled={inv.verification === "kontrol-ediliyor"}
                          onClick={() => startVerification(inv.id)}
                        >
                          <ShieldCheck /> Önce doğrula
                        </Button>
                      )}
                      <Button
                        onClick={() => {
                          requestFinancing(inv.id);
                          toast.success("Başvuru Örnek Bank'a iletildi", {
                            description: `${inv.no} · önerilen oran ${formatPercent(q.greenRate, 2)}`,
                          });
                        }}
                      >
                        <HandCoins /> Erken ödeme al
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Başvurularım</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fatura</TableHead>
                    <TableHead className="text-right">Tutar</TableHead>
                    <TableHead className="text-right">Oran</TableHead>
                    <TableHead className="text-right">Tasarruf</TableHead>
                    <TableHead>Durum</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applied.map((inv) => {
                    const q = kobiInvoiceQuote(inv);
                    return (
                      <TableRow key={inv.id}>
                        <TableCell>
                          <p className="tabular font-mono text-xs">{inv.no}</p>
                          <p className="text-xs text-muted-foreground">{inv.customerName}</p>
                        </TableCell>
                        <TableCell className="tabular text-right whitespace-nowrap">{formatTL(inv.total)}</TableCell>
                        <TableCell className="tabular text-right whitespace-nowrap">
                          <span className="text-muted-foreground line-through">{formatPercent(q.standardRate, 2)}</span>{" "}
                          <span className="font-medium text-emerald-700">{formatPercent(q.greenRate, 2)}</span>
                        </TableCell>
                        <TableCell className="tabular text-right whitespace-nowrap">{formatTL(q.saving)}</TableCell>
                        <TableCell>
                          <FinancingBadge status={inv.financing} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Karbon karneniz</CardTitle>
            <CardDescription>Bu ayki karne notunuz iskonto oranınızı belirler</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-secondary p-3">
              <GradeBadge score={CARD.score} size="lg" />
              <p className="text-sm">
                Standart {formatPercent(STANDARD_ANNUAL_RATE)} yerine{" "}
                <span className="font-semibold text-emerald-700">
                  {formatPercent(kobiInvoiceQuote({ total: 1, dueDays: 1, verification: "dogrulandi" }).greenRate)}
                </span>{" "}
                yıllık iskonto (doğrulanmış faturalarda)
              </p>
            </div>
            <GradeScale current={CARD.grade} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
