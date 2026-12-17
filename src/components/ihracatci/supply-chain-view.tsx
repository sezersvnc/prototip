"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Building, Cog, Factory, Globe, UserPlus } from "lucide-react";
import { CHART, LegendList } from "@/components/charts/chart-kit";
import { DataStatusBadge, GradeBadge, StatusPill } from "@/components/shared/badges";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { chainTotalKg } from "@/lib/carbon";
import { formatNumber, formatPercent, formatTon } from "@/lib/format";
import { EXPORT_PRODUCTS, type ChainNode } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const isReal = (n: ChainNode) => n.kind === "kendi" || n.status === "dogrulanmis";

export function SupplyChainView() {
  const [productId, setProductId] = useState(EXPORT_PRODUCTS[0].id);
  const product = EXPORT_PRODUCTS.find((p) => p.id === productId)!;
  const total = chainTotalKg(product);
  const realKg = product.tree.reduce((s, n) => s + (isReal(n) ? n.carbonKg : 0), 0);
  const missing = product.tree.filter((n) => n.kind === "tedarikci" && n.status !== "dogrulanmis");

  return (
    <>
      <PageHeader
        title="Tedarik zinciri görünümü"
        description="Bir ürün seçin: gömülü karbonun hangi tedarikçiden ne kadar geldiğini görün."
      />

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Ürün seçimi">
        {EXPORT_PRODUCTS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === productId}
            onClick={() => setProductId(p.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              p.id === productId ? "border-brand bg-brand text-white" : "bg-white hover:border-brand/40",
            )}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Karbon ağacı · {product.name}</CardTitle>
            <CardDescription>
              1 {product.unit} başına · çubuk uzunluğu toplam içindeki payı gösterir
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LegendList
              className="mb-4"
              series={[
                { key: "r", label: "Gerçek veri (doğrulanmış / kendi üretim)", color: CHART.green },
                { key: "e", label: "Tahmini (beklemede / veri yok)", color: CHART.amber },
              ]}
            />
            <motion.div key={product.id} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
              {/* Kök: ürün */}
              <motion.div
                variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}
                className="flex flex-wrap items-center gap-3 rounded-xl bg-brand-dark p-3 text-white"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-white/10">
                  <Cog className="size-5 text-amber-300" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {product.name} <span className="font-normal text-white/70">· {product.model}</span>
                  </p>
                  <p className="flex items-center gap-1 text-xs text-white/70">
                    Ege Makine A.Ş. <ArrowRight className="size-3" /> <Globe className="size-3" /> {product.buyer}
                  </p>
                </div>
                <p className="tabular text-2xl font-semibold">{formatTon(total)}</p>
              </motion.div>
              <ul className="mt-1 ml-5 border-l-2 border-dashed border-border pl-0">
                {product.tree.map((n) => (
                  <TreeNode key={n.id} node={n} total={total} depth={0} />
                ))}
              </ul>
            </motion.div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Veri kalitesi</CardTitle>
              <CardDescription>{product.name} için gerçek veri payı</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="tabular text-3xl font-semibold text-brand-dark">{formatPercent((realKg / total) * 100, 0)}</p>
              <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted" role="img" aria-label="Gerçek ve tahmini veri payı">
                <div className="h-full rounded-l-full" style={{ width: `${(realKg / total) * 100}%`, backgroundColor: CHART.green }} />
                <div className="h-full flex-1 rounded-r-full" style={{ backgroundColor: CHART.amber }} />
              </div>
              <p className="text-xs text-muted-foreground">
                Gerçek {formatTon(realKg, 2)} · Tahmini {formatTon(total - realKg, 2)}
              </p>
              {missing.length > 0 && (
                <div className="rounded-lg bg-amber-50 p-3 text-sm ring-1 ring-amber-200">
                  <p className="font-medium text-amber-950">Gerçek veri bekleyen tedarikçiler</p>
                  <ul className="mt-1 list-inside list-disc text-amber-950/80">
                    {missing.map((m) => (
                      <li key={m.id}>{m.company}</li>
                    ))}
                  </ul>
                  <Button asChild size="sm" variant="outline" className="mt-2">
                    <Link href="/ihracatci/tedarikciler">
                      <UserPlus /> Tedarikçi davet et
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>SKDM etkisi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gerçek veriyle</span>
                <span className="tabular font-medium">{formatTon(product.actualKgPerUnit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">AB varsayılan değeriyle</span>
                <span className="tabular font-medium">{formatTon(product.defaultKgPerUnit)}</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-muted-foreground">2026 ihracatı</span>
                <span className="tabular font-medium">
                  {formatNumber(product.annualQty)} {product.unit}
                </span>
              </div>
              <Button asChild variant="link" className="px-0">
                <Link href="/ihracatci/skdm-raporu">
                  SKDM raporuna git <ArrowRight />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function TreeNode({ node, total, depth }: { node: ChainNode; total: number; depth: number }) {
  const share = (node.carbonKg / total) * 100;
  const real = isReal(node);
  const Icon = node.kind === "kendi" ? Factory : Building;
  return (
    <motion.li variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0 } }} className="relative pt-3 pl-6">
      {/* yatay bağlantı çizgisi */}
      <span className="absolute top-8 left-0 h-0.5 w-5 bg-border" aria-hidden />
      <div className={cn("rounded-xl border bg-white p-3", depth > 0 && "bg-muted/30")}>
        <div className="flex flex-wrap items-start gap-3">
          <span
            className={cn(
              "inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
              node.kind === "kendi" ? "bg-secondary text-brand" : "bg-muted text-foreground/70",
            )}
          >
            <Icon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{node.company}</p>
            <p className="text-xs text-muted-foreground">{node.item}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {node.kind === "kendi" ? <StatusPill tone="good">Kendi üretim · faturalardan</StatusPill> : node.status && <DataStatusBadge status={node.status} />}
              {node.score != null && <GradeBadge score={node.score} size="sm" />}
            </div>
          </div>
          <div className="text-right">
            <p className="tabular text-base font-semibold text-brand-dark">{formatTon(node.carbonKg, 2)}</p>
            <p className="tabular text-xs text-muted-foreground">{formatPercent(share, 0)}</p>
          </div>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: real ? CHART.green : CHART.amber }}
            initial={{ width: 0 }}
            animate={{ width: `${share}%` }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
        </div>
      </div>
      {node.children && (
        <ul className="ml-5 border-l-2 border-dashed border-border">
          {node.children.map((c) => (
            <TreeNode key={c.id} node={c} total={total} depth={depth + 1} />
          ))}
        </ul>
      )}
    </motion.li>
  );
}
