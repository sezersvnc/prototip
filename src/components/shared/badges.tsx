import {
  BadgeCheck,
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock,
  LoaderCircle,
  Mail,
  TriangleExclamationPoint,
  type LucideIcon,
} from "lucide-react";
import type { ApplicationStatus } from "@/store/app-store";
import { gradeFromScore, gradeLabel } from "@/lib/carbon";
import type { FinancingStatus, VerificationStatus } from "@/lib/invoice";
import type { DataStatus, Grade } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

// Karbon karnesi renkleri – enerji etiketi geleneği (harf her zaman yazılır, renk yalnızca destekler)
const GRADE_STYLE: Record<Grade, string> = {
  A: "bg-emerald-600 text-white",
  B: "bg-lime-500 text-lime-950",
  C: "bg-amber-400 text-amber-950",
  D: "bg-orange-500 text-white",
  E: "bg-red-600 text-white",
};

export function GradeBadge({
  score,
  grade,
  size = "md",
  showScore = true,
  className,
}: {
  score?: number | null;
  grade?: Grade;
  size?: "sm" | "md" | "lg";
  showScore?: boolean;
  className?: string;
}) {
  if (score == null && !grade) {
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs text-muted-foreground", className)}>
        <CircleDashed className="size-3.5" /> Karne yok
      </span>
    );
  }
  const g = grade ?? gradeFromScore(score!);
  const box = size === "lg" ? "size-12 text-2xl rounded-xl" : size === "sm" ? "size-5 text-[11px] rounded" : "size-7 text-sm rounded-md";
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} title={`${g} karne – ${gradeLabel(g)}`}>
      <span className={cn("inline-flex items-center justify-center font-bold", box, GRADE_STYLE[g])}>{g}</span>
      {showScore && score != null && (
        <span className={cn("tabular text-muted-foreground", size === "lg" ? "text-sm" : "text-xs")}>
          {score}/100
        </span>
      )}
    </span>
  );
}

type Tone = "good" | "warn" | "bad" | "info" | "neutral" | "progress";

const TONE: Record<Tone, string> = {
  good: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  warn: "bg-amber-50 text-amber-900 ring-amber-600/25",
  bad: "bg-red-50 text-red-800 ring-red-600/20",
  info: "bg-sky-50 text-sky-800 ring-sky-600/20",
  neutral: "bg-muted text-muted-foreground ring-foreground/10",
  progress: "bg-violet-50 text-violet-800 ring-violet-600/20",
};

export function StatusPill({
  tone,
  icon: Icon,
  children,
  spin,
  className,
}: {
  tone: Tone;
  icon?: LucideIcon;
  children: React.ReactNode;
  spin?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        TONE[tone],
        className,
      )}
    >
      {Icon && <Icon className={cn("size-3.5", spin && "animate-spin")} aria-hidden />}
      {children}
    </span>
  );
}

export function DataStatusBadge({ status }: { status: DataStatus | "davet-edildi" }) {
  switch (status) {
    case "dogrulanmis":
      return <StatusPill tone="good" icon={BadgeCheck}>Doğrulanmış</StatusPill>;
    case "beklemede":
      return <StatusPill tone="warn" icon={Clock}>Beklemede</StatusPill>;
    case "davet-edildi":
      return <StatusPill tone="info" icon={Mail}>Davet edildi</StatusPill>;
    default:
      return <StatusPill tone="neutral" icon={CircleDashed}>Veri yok</StatusPill>;
  }
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  switch (status) {
    case "dogrulandi":
      return <StatusPill tone="good" icon={BadgeCheck}>Doğrulandı</StatusPill>;
    case "kontrol-ediliyor":
      return <StatusPill tone="progress" icon={LoaderCircle} spin>Kontrol ediliyor</StatusPill>;
    case "uyari":
      return <StatusPill tone="bad" icon={TriangleExclamationPoint}>Uyarı</StatusPill>;
    default:
      return <StatusPill tone="warn" icon={Clock}>Doğrulama bekliyor</StatusPill>;
  }
}

export function FinancingBadge({ status }: { status: FinancingStatus }) {
  switch (status) {
    case "beklemede":
      return <StatusPill tone="warn" icon={Clock}>Bankada</StatusPill>;
    case "onaylandi":
      return <StatusPill tone="good" icon={CircleCheck}>Finanse edildi</StatusPill>;
    case "reddedildi":
      return <StatusPill tone="bad" icon={CircleX}>Reddedildi</StatusPill>;
    default:
      return <StatusPill tone="neutral">Başvuru yok</StatusPill>;
  }
}

export function ApplicationBadge({ status }: { status: ApplicationStatus }) {
  switch (status) {
    case "onaylandi":
      return <StatusPill tone="good" icon={CircleCheck}>Onaylandı</StatusPill>;
    case "reddedildi":
      return <StatusPill tone="bad" icon={CircleX}>Reddedildi</StatusPill>;
    default:
      return <StatusPill tone="warn" icon={Clock}>Beklemede</StatusPill>;
  }
}
