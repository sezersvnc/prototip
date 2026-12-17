import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Değerlerin demo amaçlı olduğunu belirten küçük not */
export function DemoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-1.5 text-xs text-muted-foreground", className)}>
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function FactorNote({ className }: { className?: string }) {
  return (
    <DemoNote className={className}>
      Emisyon faktörleri demo değeridir: elektrik 0,44 kg CO₂e/kWh · doğalgaz 2,0 kg CO₂e/m³ · mazot 2,7 kg
      CO₂e/litre. Gerçek uygulamada resmi ve güncel faktörler kullanılır.
    </DemoNote>
  );
}
