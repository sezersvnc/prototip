import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-white",
        className,
      )}
      aria-hidden
    >
      <Leaf className="size-4.5" />
      <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-brand-amber ring-2 ring-white" />
    </span>
  );
}

export function Brand({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark className={inverted ? "bg-white/10 ring-1 ring-white/20" : undefined} />
      <span className={cn("text-base font-semibold tracking-tight", inverted ? "text-white" : "text-brand-dark")}>
        Katma Karbon
      </span>
    </span>
  );
}
