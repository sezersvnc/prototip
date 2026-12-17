"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { Cog, Factory, FileText, Globe, Recycle, RotateCcw, type LucideIcon } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

// Zincirdeki katkılar (t CO₂e) – grafik paleti dataviz doğrulayıcısından geçti
const SEGMENTS = [
  { key: "hurda", label: "Hurdacı katkısı", value: 0.3, color: "#c27c0e" },
  { key: "celik", label: "Çelik üreticisi katkısı", value: 1.6, color: "#1f7a4d" },
  { key: "makine", label: "Makine üreticisi katkısı", value: 0.5, color: "#257de0" },
];
const MAX = 2.4;

interface FlowNode {
  icon: LucideIcon;
  role: string;
  company: string;
  added: string;
  total: number;
  segments: number;
  invoiceLabel?: string;
}

const NODES: FlowNode[] = [
  { icon: Recycle, role: "Hurdacı", company: "Demir Hurda Ltd.", added: "+0,3 t toplama ve ayrıştırma", total: 0.3, segments: 1, invoiceLabel: "0,3 t" },
  { icon: Factory, role: "Çelik profil üreticisi", company: "Anadolu Çelik Profil A.Ş.", added: "+1,6 t elektrik, doğalgaz, mazot", total: 1.9, segments: 2, invoiceLabel: "1,9 t" },
  { icon: Cog, role: "Makine üreticisi", company: "Ege Makine A.Ş.", added: "+0,5 t parçalar ve montaj", total: 2.4, segments: 3, invoiceLabel: "2,4 t" },
  { icon: Globe, role: "AB'li alıcı", company: "Müller Maschinen GmbH", added: "SKDM beyanı gerçek veriyle", total: 2.4, segments: 3 },
];

function AnimatedTon({ value, run }: { value: number; run: boolean }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => formatNumber(v, 1));
  useEffect(() => {
    const controls = animate(mv, run ? value : 0, { duration: run ? 0.9 : 0.25, ease: "easeOut" });
    return () => controls.stop();
  }, [run, value, mv]);
  return <motion.span className="tabular">{text}</motion.span>;
}

function Connector({ lit, label }: { lit: boolean; label?: string }) {
  return (
    <div className="relative flex h-14 w-full items-center justify-center lg:h-auto lg:w-24 lg:shrink-0">
      {/* Çizgi: telefonda dikey, masaüstünde yatay */}
      <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-border lg:inset-x-0 lg:inset-y-auto lg:top-1/2 lg:left-0 lg:h-0.5 lg:w-auto lg:translate-x-0 lg:-translate-y-1/2" />
      <motion.div
        className="absolute inset-y-0 left-1/2 w-0.5 origin-top -translate-x-1/2 bg-brand lg:hidden"
        initial={false}
        animate={{ scaleY: lit ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        className="absolute top-1/2 left-0 hidden h-0.5 w-full origin-left -translate-y-1/2 bg-brand lg:block"
        initial={false}
        animate={{ scaleX: lit ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      />
      {lit && label && (
        <motion.span
          key={label}
          initial={{ opacity: 0, scale: 0.7, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          className="relative z-10 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-amber-950 shadow-sm ring-1 ring-amber-300"
        >
          <FileText className="size-3" aria-hidden /> e-Fatura · {label}
        </motion.span>
      )}
    </div>
  );
}

export function CarbonFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(-1);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    let i = -1;
    const step = () => {
      i = i >= 6 ? 0 : i + 1;
      setTick(i);
    };
    const t0 = window.setTimeout(step, 250);
    const iv = window.setInterval(step, 1500);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(iv);
    };
  }, [inView, reduced, runId]);

  // 0..3 sırayla yanar, ardından birkaç adım tam zincirde bekler, sonra baştan başlar
  const active = reduced ? 3 : Math.min(tick, 3);

  return (
    <div ref={ref} className="space-y-6">
      <div className="flex flex-col items-stretch lg:flex-row lg:items-stretch">
        {NODES.map((n, i) => {
          const lit = i <= active;
          const Icon = n.icon;
          return (
            <div key={n.company} className="contents">
              <motion.div
                initial={false}
                animate={{ opacity: lit ? 1 : 0.45, y: lit ? 0 : 6 }}
                transition={{ duration: 0.4 }}
                className={cn(
                  "flex flex-1 flex-col rounded-2xl border bg-white p-4 shadow-sm transition-shadow",
                  i === active && "shadow-lg ring-2 ring-amber-400",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                      lit ? "bg-brand text-white" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">{n.role}</p>
                    <p className="truncate text-sm font-semibold text-brand-dark">{n.company}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{n.added}</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-brand-dark">
                  <AnimatedTon value={n.total} run={lit} /> <span className="text-sm font-medium">t CO₂e</span>
                </p>
                <div
                  className="mt-3 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
                  role="img"
                  aria-label={`Biriken karbon: ${formatNumber(n.total, 1)} t CO₂e`}
                >
                  {SEGMENTS.slice(0, n.segments).map((s) => (
                    <motion.span
                      key={s.key}
                      className="h-full first:rounded-l-full last:rounded-r-full"
                      style={{ backgroundColor: s.color }}
                      initial={false}
                      animate={{ width: lit ? `${(s.value / MAX) * 100}%` : "0%" }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  ))}
                </div>
              </motion.div>
              {i < NODES.length - 1 && <Connector lit={i + 1 <= active} label={n.invoiceLabel} />}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Renk açıklaması">
          {SEGMENTS.map((s) => (
            <li key={s.key} className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden />
              {s.label} ({formatNumber(s.value, 1)} t)
            </li>
          ))}
        </ul>
        {!reduced && (
          <button
            type="button"
            onClick={() => {
              setTick(-1);
              setRunId((r) => r + 1);
            }}
            className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-brand hover:underline"
          >
            <RotateCcw className="size-3.5" aria-hidden /> Animasyonu tekrar oynat
          </button>
        )}
      </div>
    </div>
  );
}
