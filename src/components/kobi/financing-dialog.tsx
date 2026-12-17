"use client";

import { HandCoins, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { FinancingComparison } from "@/components/shared/financing-comparison";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate, formatTon } from "@/lib/format";
import { kobiInvoiceQuote, type IssuedInvoice } from "@/lib/invoice";
import { useAppStore } from "@/store/app-store";

/** KOBİ: bir fatura için erken ödeme (fatura finansmanı) başvurusu */
export function FinancingDialog({
  invoice,
  onOpenChange,
}: {
  invoice: IssuedInvoice | null;
  onOpenChange: (open: boolean) => void;
}) {
  const requestFinancing = useAppStore((s) => s.requestFinancing);
  const startVerification = useAppStore((s) => s.startVerification);
  const quote = invoice ? kobiInvoiceQuote(invoice) : null;

  return (
    <Dialog open={!!invoice} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-4rem)] overflow-y-auto sm:max-w-xl">
        {invoice && quote && (
          <>
            <DialogHeader>
              <DialogTitle>Erken ödeme al</DialogTitle>
              <DialogDescription>
                {invoice.no} · {invoice.customerName} · {formatDate(invoice.date)} · {formatTon(invoice.carbonKg)}
              </DialogDescription>
            </DialogHeader>
            <FinancingComparison amount={invoice.total} days={invoice.dueDays} quote={quote} />
            {invoice.verification !== "dogrulandi" && (
              <Button
                variant="outline"
                onClick={() => {
                  startVerification(invoice.id);
                  toast.info("Yapay zekâ doğrulaması başlatıldı");
                }}
                disabled={invoice.verification === "kontrol-ediliyor"}
              >
                <ShieldCheck /> Önce karbon verisini doğrula
              </Button>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Vazgeç
              </Button>
              <Button
                onClick={() => {
                  requestFinancing(invoice.id);
                  toast.success("Başvuru Örnek Bank'a iletildi", {
                    description: `${invoice.no} · önerilen oran %${quote.greenRate}`,
                  });
                  onOpenChange(false);
                }}
              >
                <HandCoins /> Başvuruyu gönder
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
