"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { Eye, FilePlus, HandCoins } from "lucide-react";
import { FinancingDialog } from "@/components/kobi/financing-dialog";
import { InvoicePreview } from "@/components/kobi/invoice-preview";
import { FinancingBadge, StatusPill, VerificationBadge } from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { addDays, formatDate, formatNumber, formatTL, formatTon } from "@/lib/format";
import { getCustomer } from "@/lib/invoice";
import { DEMO_TODAY } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";

export function IssuedInvoices() {
  const invoices = useAppStore((s) => s.issuedInvoices);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [financeId, setFinanceId] = useState<string | null>(null);

  // Sayfadan ayrılınca açık pencereleri kapat (Next.js sayfayı gizli tutar)
  useLayoutEffect(
    () => () => {
      setPreviewId(null);
      setFinanceId(null);
    },
    [],
  );

  const preview = invoices.find((i) => i.id === previewId) ?? null;
  const finance = invoices.find((i) => i.id === financeId) ?? null;
  const totalCarbon = invoices.reduce((s, i) => s + i.carbonKg, 0);

  return (
    <>
      <PageHeader
        title="Kesilen faturalar"
        description={`${invoices.length} fatura · müşterilerinize toplam ${formatTon(totalCarbon)} karbon devredildi`}
        actions={
          <Button asChild>
            <Link href="/kobi/fatura-kes">
              <FilePlus /> Yeni fatura
            </Link>
          </Button>
        }
      />
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fatura</TableHead>
                <TableHead>Müşteri</TableHead>
                <TableHead className="text-right">Tutar (KDV dahil)</TableHead>
                <TableHead>Vade</TableHead>
                <TableHead className="text-right">Karbon</TableHead>
                <TableHead>Doğrulama · finansman</TableHead>
                <TableHead className="text-right">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => {
                const canFinance = inv.financing === "yok" || inv.financing === "reddedildi";
                return (
                  <TableRow key={inv.id} data-demo-id={inv.isDemo ? "kesilen-demo" : undefined}>
                    <TableCell>
                      <p className="tabular font-mono text-xs font-medium">{inv.no}</p>
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {formatDate(inv.date)}
                        {inv.date === DEMO_TODAY && <StatusPill tone="info">Yeni</StatusPill>}
                      </p>
                    </TableCell>
                    <TableCell className="min-w-44">
                      <p className="font-medium">{inv.customerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {inv.lines.map((l) => `${l.name} (${formatNumber(l.qty, l.qty % 1 ? 1 : 0)} t)`).join(", ")}
                      </p>
                    </TableCell>
                    <TableCell className="tabular text-right whitespace-nowrap">{formatTL(inv.total)}</TableCell>
                    <TableCell className="tabular text-xs whitespace-nowrap text-muted-foreground">
                      {inv.dueDays} gün
                      <br />
                      {formatDate(addDays(inv.date, inv.dueDays))}
                    </TableCell>
                    <TableCell className="tabular text-right font-semibold whitespace-nowrap text-brand-dark">
                      {formatTon(inv.carbonKg)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1">
                        <VerificationBadge status={inv.verification} />
                        <FinancingBadge status={inv.financing} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setPreviewId(inv.id)}
                          aria-label={`${inv.no} faturasını görüntüle`}
                          title="Faturayı görüntüle"
                        >
                          <Eye />
                        </Button>
                        {canFinance && (
                          <Button size="sm" onClick={() => setFinanceId(inv.id)}>
                            <HandCoins /> Erken ödeme al
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreviewId(null)}>
        <DialogContent className="max-h-[calc(100dvh-4rem)] overflow-y-auto sm:max-w-2xl">
          {preview && (
            <>
              <DialogHeader>
                <DialogTitle>e-Fatura {preview.no}</DialogTitle>
                <DialogDescription>ETTN: {preview.uuid}</DialogDescription>
              </DialogHeader>
              <InvoicePreview
                no={preview.no}
                uuid={preview.uuid}
                date={preview.date}
                dueDays={preview.dueDays}
                customer={getCustomer(preview.customerId)}
                lines={preview.lines}
                totals={preview}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <FinancingDialog invoice={finance} onOpenChange={(o) => !o && setFinanceId(null)} />
    </>
  );
}
