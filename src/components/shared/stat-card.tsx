import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Tek bir başlık değeri gösteren kutucuk (grafik değil – "stat tile") */
export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = false,
  className,
  children,
  ...rest
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: LucideIcon;
  accent?: boolean;
  className?: string;
  children?: ReactNode;
} & Omit<React.ComponentProps<"div">, "children">) {
  return (
    <Card className={cn("gap-2 p-4", accent && "bg-brand text-white ring-brand", className)} {...rest}>
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-xs font-medium", accent ? "text-white/75" : "text-muted-foreground")}>{label}</p>
        {Icon && (
          <span
            className={cn(
              "inline-flex size-7 items-center justify-center rounded-md",
              accent ? "bg-white/15 text-white" : "bg-secondary text-brand",
            )}
          >
            <Icon className="size-4" aria-hidden />
          </span>
        )}
      </div>
      <div className="text-2xl font-semibold tracking-tight">{value}</div>
      {sub && <div className={cn("text-xs", accent ? "text-white/75" : "text-muted-foreground")}>{sub}</div>}
      {children}
    </Card>
  );
}
