"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Cog,
  Factory,
  Globe,
  Landmark,
  Maximize2,
  Minus,
  Presentation,
  Recycle,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { DEMO_STEPS, DEMO_SUMMARY, getDemoInvoice } from "@/components/demo/demo-steps";
import { Button } from "@/components/ui/button";
import { financingQuote, kobiCurrentCard } from "@/lib/carbon";
import { formatEUR, formatTL } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { useDemoStore } from "@/store/demo-store";

const TOTAL = DEMO_STEPS.length;

export function DemoLayer() {
  const open = useDemoStore((s) => s.open);
  return (
    <>
      <Highlighter />
      <AnimatePresence>{open ? <DemoPanel key="panel" /> : <Launcher key="launcher" />}</AnimatePresence>
    </>
  );
}

function useGoToStep() {
  const router = useRouter();
  const pathname = usePathname();
  return (i: number) => {
    const { setStep, setHighlight, setReportOpen } = useDemoStore.getState();
    setReportOpen(false);
    if (i < 0) {
      setStep(-1);
      setHighlight(null);
      return;
    }
    if (i >= TOTAL) {
      setStep(TOTAL);
      setHighlight(null);
      return;
    }
    const step = DEMO_STEPS[i];
    step.prepare?.();
    setStep(i);
    setHighlight(step.highlightId);
    if (pathname !== step.route) router.push(step.route);
  };
}

function Launcher() {
  const setOpen = useDemoStore((s) => s.setOpen);
  const step = useDemoStore((s) => s.step);
  const setHighlight = useDemoStore((s) => s.setHighlight);
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      onClick={() => {
        setOpen(true);
        if (step >= 0 && step < TOTAL) setHighlight(DEMO_STEPS[step].highlightId);
      }}
      className="fixed right-3 bottom-3 z-45 inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-amber-950 shadow-lg ring-1 ring-amber-500/40 hover:bg-amber-300 sm:right-5 sm:bottom-5"
      style={{ pointerEvents: "auto" }}
    >
      <Presentation className="size-4" aria-hidden />
      Demo Senaryosu
      {step >= 0 && step < TOTAL && (
        <span className="rounded-full bg-amber-950/10 px-1.5 text-xs">
          {step + 1}/{TOTAL}
        </span>
      )}
    </motion.button>
  );
}

function DemoPanel() {
  const { step, minimized, setMinimized, setOpen } = useDemoStore();
  const appState = useAppStore();
  const goTo = useGoToStep();
  const [resetOnStart, setResetOnStart] = useState(true);
  const checkboxId = useId();

  // Sunum kolaylığı: ← / → tuşlarıyla adımlar arasında gezin
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const cur = useDemoStore.getState().step;
      if (e.key === "ArrowRight" && cur >= 0 && cur < TOTAL) goTo(cur + 1);
      if (e.key === "ArrowLeft" && cur > 0 && cur <= TOTAL) goTo(cur - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const start = () => {
    if (resetOnStart) useAppStore.getState().resetAll();
    goTo(0);
  };

  const current = step >= 0 && step < TOTAL ? DEMO_STEPS[step] : null;
  const actionDone = current?.action?.isDone?.(appState) ?? false;

  return (
    <motion.section
      role="dialog"
      aria-label="Demo senaryosu"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      style={{ pointerEvents: "auto" }}
      className="fixed inset-x-2 bottom-2 z-[55] max-h-[calc(100dvh-var(--banner-h)-16px)] overflow-y-auto rounded-2xl border bg-white shadow-2xl ring-1 ring-black/5 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[400px]"
    >
      {/* Başlık */}
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b bg-brand-dark px-3 py-2 text-white">
        <Presentation className="size-4 text-amber-300" aria-hidden />
        <p className="text-sm font-semibold">Demo Senaryosu</p>
        {current && (
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px]">
            Adım {step + 1}/{TOTAL}
          </span>
        )}
        <div className="ml-auto flex items-center">
          {minimized && current && (
            <button
              type="button"
              onClick={() => goTo(step + 1)}
              className="rounded-md p-1.5 hover:bg-white/10"
              aria-label="Sonraki adım"
            >
              <ChevronRight className="size-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMinimized(!minimized)}
            className="rounded-md p-1.5 hover:bg-white/10"
            aria-label={minimized ? "Paneli büyüt" : "Paneli küçült"}
          >
            {minimized ? <Maximize2 className="size-4" /> : <Minus className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1.5 hover:bg-white/10"
            aria-label="Demo panelini kapat"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {minimized ? (
        current && (
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="block w-full truncate px-3 py-2 text-left text-sm font-medium text-brand-dark"
          >
            {current.title}
          </button>
        )
      ) : (
        <div className="p-4">
          {/* İlerleme çubuğu */}
          {step >= 0 && (
            <div className="mb-3 flex gap-1" aria-hidden>
              {DEMO_STEPS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  tabIndex={-1}
                  onClick={() => goTo(i)}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors",
                    i < step || step >= TOTAL ? "bg-brand" : i === step ? "bg-amber-400" : "bg-muted",
                  )}
                />
              ))}
            </div>
          )}

          {step < 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-brand-dark">Karbon faturayla akıyor – 5 adımda</h2>
              <MiniChain active={-1} />
              <ol className="space-y-1.5 text-sm">
                {DEMO_STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-2">
                    <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-brand">
                      {i + 1}
                    </span>
                    <span>{s.title}</span>
                  </li>
                ))}
              </ol>
              <label htmlFor={checkboxId} className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  id={checkboxId}
                  type="checkbox"
                  checked={resetOnStart}
                  onChange={(e) => setResetOnStart(e.target.checked)}
                  className="size-3.5 accent-[var(--brand)]"
                />
                Başlamadan önce demo verilerini sıfırla (önerilir)
              </label>
              <Button className="w-full" size="lg" onClick={start}>
                Senaryoyu başlat <ArrowRight />
              </Button>
              <p className="text-center text-[11px] text-muted-foreground">İpucu: ← / → tuşlarıyla adımlar arasında geçebilirsiniz.</p>
            </div>
          )}

          {current && (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{current.panel}</p>
                <h2 className="mt-0.5 text-base font-semibold text-brand-dark">{current.title}</h2>
              </div>
              <MiniChain active={current.chainIndex} />
              <p className="text-sm leading-relaxed text-foreground/85">{current.description(appState)}</p>
              {current.action && (
                <Button
                  className={cn(
                    "w-full",
                    actionDone
                      ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/20 hover:bg-emerald-50"
                      : "bg-amber-400 text-amber-950 hover:bg-amber-300",
                  )}
                  size="lg"
                  disabled={actionDone}
                  onClick={current.action.run}
                >
                  {actionDone ? (
                    <>
                      <Check /> {current.action.doneLabel ?? "Tamamlandı"}
                    </>
                  ) : (
                    <>
                      <Sparkles /> {current.action.label}
                    </>
                  )}
                </Button>
              )}
            </div>
          )}

          {step >= TOTAL && <DoneView onRestart={() => { useAppStore.getState().resetAll(); goTo(0); }} />}

          {/* Gezinme */}
          {step >= 0 && (
            <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3">
              <Button variant="ghost" size="sm" onClick={() => goTo(step - 1)} disabled={step <= 0}>
                <ChevronLeft /> Geri
              </Button>
              {step < TOTAL ? (
                <Button size="sm" onClick={() => goTo(step + 1)}>
                  {step === TOTAL - 1 ? "Bitir" : "İleri"} <ChevronRight />
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
                  Kapat
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </motion.section>
  );
}

function DoneView({ onRestart }: { onRestart: () => void }) {
  const s = useAppStore();
  const inv = getDemoInvoice(s);
  const q = financingQuote({
    amount: inv?.total ?? 202800,
    days: inv?.dueDays ?? 75,
    score: kobiCurrentCard().score,
    verified: true,
  });
  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-brand-dark">Senaryo tamamlandı</h2>
      <MiniChain active={4} />
      <ul className="space-y-2 text-sm">
        <li className="flex gap-2">
          <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          Karbon faturayla aktı: 0,3 t → 1,9 t → 2,4 t CO₂e
        </li>
        <li className="flex gap-2">
          <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          Anadolu Çelik: doğrulanmış veriyle {formatTL(q.saving)} finansman tasarrufu
        </li>
        <li className="flex gap-2">
          <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          Ege Makine: SKDM’de gerçek veriyle tahmini {formatEUR(DEMO_SUMMARY.cbamSavingEUR)} tasarruf
        </li>
      </ul>
      <Button variant="outline" className="w-full" onClick={onRestart}>
        <RotateCcw /> Sıfırla ve baştan başlat
      </Button>
    </div>
  );
}

const CHAIN = [
  { icon: Recycle, label: "Hurdacı", value: "0,3 t" },
  { icon: Factory, label: "Çelik", value: "1,9 t" },
  { icon: Landmark, label: "Banka", value: "−3 puan" },
  { icon: Cog, label: "Makine", value: "2,4 t" },
  { icon: Globe, label: "AB alıcı", value: "SKDM" },
];

/** Demo panelindeki küçük zincir göstergesi */
function MiniChain({ active }: { active: number }) {
  // active: 0 hurdacı, 1 çelik, 2 banka, 3 makine+AB, 4 tümü
  const isOn = (i: number) => active >= 4 || i === active || (active === 3 && i === 4);
  return (
    <div className="flex items-center justify-between rounded-xl bg-muted/60 p-2">
      {CHAIN.map((c, i) => {
        const Icon = c.icon;
        const on = isOn(i);
        return (
          <div key={c.label} className="flex items-center">
            <div className="flex w-14 flex-col items-center gap-0.5 text-center">
              <span
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-full transition-colors",
                  on ? "bg-brand text-white" : "bg-white text-muted-foreground ring-1 ring-border",
                )}
              >
                <Icon className="size-3.5" aria-hidden />
              </span>
              <span className={cn("text-[10px] leading-tight", on ? "font-semibold text-brand-dark" : "text-muted-foreground")}>
                {c.label}
              </span>
              <span className={cn("tabular text-[10px] leading-tight", on ? "text-amber-700" : "text-muted-foreground/80")}>
                {c.value}
              </span>
            </div>
            {i < CHAIN.length - 1 && <ChevronRight className="size-3 text-muted-foreground/60" aria-hidden />}
          </div>
        );
      })}
    </div>
  );
}

/** Etkin adımın öğesini bulur, vurgular ve ekrana kaydırır */
function Highlighter() {
  const highlightId = useDemoStore((s) => s.highlightId);
  const open = useDemoStore((s) => s.open);
  const pathname = usePathname();

  useEffect(() => {
    if (!open || !highlightId) return;
    let current: HTMLElement | null = null;
    let scrolled = false;
    const tick = () => {
      if (current && current.isConnected && current.getClientRects().length > 0) return;
      current?.removeAttribute("data-demo-active");
      // Next.js gizli (Activity) sayfaları DOM'da tutar: yalnızca görünür öğeyi seç
      const nodes = Array.from(document.querySelectorAll<HTMLElement>(`[data-demo-id="${highlightId}"]`));
      current = nodes.find((n) => n.getClientRects().length > 0) ?? null;
      if (current) {
        current.setAttribute("data-demo-active", "true");
        if (!scrolled) {
          scrolled = true;
          // Telefonda demo paneli ekranın alt yarısını kaplar: vurgulanan öğeyi üste hizala
          const narrow = window.matchMedia("(max-width: 639px)").matches;
          current.scrollIntoView({ behavior: "smooth", block: narrow ? "start" : "center" });
        }
      }
    };
    tick();
    const iv = window.setInterval(tick, 300);
    return () => {
      window.clearInterval(iv);
      current?.removeAttribute("data-demo-active");
    };
  }, [highlightId, open, pathname]);

  return null;
}
