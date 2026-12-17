import { ArrowRight, Leaf, ShieldExclamationPoint } from "lucide-react";
import { GradeBadge } from "@/components/shared/badges";
import type { FinancingQuote } from "@/lib/carbon";
import { formatNumber, formatPercent, formatTL } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Standart iskonto ile karbon karnesine göre indirimli (yeşil) iskontoyu yan yana gösterir */
export function FinancingComparison({
  amount,
  days,
  quote,
  className,
}: {
  amount: number;
  days: number;
  quote: FinancingQuote;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Fatura tutarı</p>
          <p className="tabular font-semibold">{formatTL(amount)}</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Vade</p>
          <p className="tabular font-semibold">{formatNumber(days)} gün</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
        <div className="rounded-xl border p-3">
          <p className="text-xs font-medium text-muted-foreground">Standart iskonto</p>
          <p className="tabular mt-1 text-xl font-semibold">{formatPercent(quote.standardRate, 2)}</p>
          <p className="text-xs text-muted-foreground">yıllık</p>
          <dl className="mt-2 space-y-1 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">İskonto tutarı</dt>
              <dd className="tabular">{formatTL(quote.standardDiscount)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Hesabınıza geçen</dt>
              <dd className="tabular font-medium">{formatTL(quote.netStandard)}</dd>
            </div>
          </dl>
        </div>
        <div className="hidden items-center justify-center text-muted-foreground sm:flex">
          <ArrowRight className="size-5" aria-hidden />
        </div>
        <div className="rounded-xl border border-emerald-600/30 bg-emerald-50/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-emerald-900">Yeşil iskonto (karbon karnesi)</p>
            <GradeBadge score={quote.score} size="sm" showScore={false} />
          </div>
          <p className="tabular mt-1 text-xl font-semibold text-emerald-900">{formatPercent(quote.greenRate, 2)}</p>
          <p className="text-xs text-emerald-900/70">
            yıllık · {quote.reductionPts > 0 ? `−${formatNumber(quote.reductionPts, quote.reductionPts % 1 ? 1 : 0)} puan` : "indirim yok"}
          </p>
          <dl className="mt-2 space-y-1 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-emerald-900/70">İskonto tutarı</dt>
              <dd className="tabular">{formatTL(quote.greenDiscount)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-emerald-900/70">Hesabınıza geçen</dt>
              <dd className="tabular font-medium">{formatTL(quote.netGreen)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {quote.saving > 0 ? (
        <div className="flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-2 text-sm font-medium text-amber-950">
          <Leaf className="size-4 shrink-0" aria-hidden />
          Karbon karneniz sayesinde {formatTL(quote.saving)} tasarruf
        </div>
      ) : (
        <div className="flex items-start gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          <ShieldExclamationPoint className="mt-0.5 size-4 shrink-0" aria-hidden />
          {quote.verified
            ? "Bu karne notunda yeşil iskonto indirimi uygulanmıyor."
            : "Karbon verisi doğrulanmadığı için yeşil iskonto uygulanamıyor. Önce doğrulamayı tamamlayın."}
        </div>
      )}
    </div>
  );
}
