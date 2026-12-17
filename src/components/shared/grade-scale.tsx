import { GradeBadge } from "@/components/shared/badges";
import { GRADE_DISCOUNT_PTS, GRADE_THRESHOLDS } from "@/lib/carbon";
import { formatNumber } from "@/lib/format";
import type { Grade } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

/** A–E karne ölçeği ve karşılık gelen yeşil iskonto indirimi */
export function GradeScale({ current, className }: { current?: Grade; className?: string }) {
  return (
    <ul className={cn("space-y-1.5", className)}>
      {GRADE_THRESHOLDS.map((t, i) => {
        const max = i === 0 ? 100 : GRADE_THRESHOLDS[i - 1].min - 1;
        const pts = GRADE_DISCOUNT_PTS[t.grade];
        const on = t.grade === current;
        return (
          <li
            key={t.grade}
            className={cn(
              "flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm",
              on ? "bg-amber-50 ring-1 ring-amber-300" : "",
            )}
          >
            <GradeBadge grade={t.grade} showScore={false} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block leading-tight">{t.label}</span>
              <span className="tabular block text-xs text-muted-foreground">
                {t.min}–{max} puan
              </span>
            </span>
            <span
              className={cn(
                "tabular shrink-0 text-xs font-medium",
                pts > 0 ? "text-emerald-700" : "text-muted-foreground",
              )}
            >
              {pts > 0 ? `−${formatNumber(pts, pts % 1 ? 1 : 0)} puan` : "indirim yok"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
