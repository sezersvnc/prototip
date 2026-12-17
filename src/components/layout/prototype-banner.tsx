import { FlaskConical } from "lucide-react";

/** Her sayfanın üstünde sabit duran küçük uyarı bandı */
export function PrototypeBanner() {
  return (
    <div
      role="note"
      className="sticky top-0 z-[60] flex h-(--banner-h) items-center justify-center gap-1.5 bg-amber-100 px-3 text-[11px] font-medium text-amber-950 sm:text-xs"
    >
      <FlaskConical className="size-3.5 shrink-0" aria-hidden />
      <span className="truncate">Prototip: tüm veriler örnek amaçlıdır.</span>
    </div>
  );
}
