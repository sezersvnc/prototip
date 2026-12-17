"use client";

import { useId, useState } from "react";
import { GradeBadge } from "@/components/shared/badges";
import { DemoNote } from "@/components/shared/demo-note";
import { FinancingComparison } from "@/components/shared/financing-comparison";
import { GradeScale } from "@/components/shared/grade-scale";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { financingQuote, gradeLabel } from "@/lib/carbon";
import { formatPercent, formatTL } from "@/lib/format";
import { STANDARD_ANNUAL_RATE } from "@/lib/mock-data";

export function DiscountCalculator() {
  const [amount, setAmount] = useState(202800);
  const [days, setDays] = useState(75);
  const [score, setScore] = useState(87);
  const [verified, setVerified] = useState(true);
  const ids = { amount: useId(), days: useId(), score: useId(), verified: useId() };
  const q = financingQuote({ amount, days, score, verified });

  return (
    <>
      <PageHeader
        title="İskonto hesaplayıcı"
        description={`Standart yıllık iskonto ${formatPercent(STANDARD_ANNUAL_RATE)} (demo). Doğrulanmış karbon karnesi A–E notuna göre 0,5–3 puan indirim alır.`}
      />
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Parametreler</CardTitle>
            <CardDescription>Kaydırıcılarla senaryo oluşturun</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <SliderField
              id={ids.amount}
              label="Fatura tutarı"
              display={formatTL(amount, 0)}
              value={amount}
              min={10000}
              max={5000000}
              step={100}
              onChange={setAmount}
              hint={["10.000 TL", "5.000.000 TL"]}
            />
            <SliderField
              id={ids.days}
              label="Vade"
              display={`${days} gün`}
              value={days}
              min={15}
              max={180}
              step={15}
              onChange={setDays}
              hint={["15 gün", "180 gün"]}
            />
            <SliderField
              id={ids.score}
              label="Karbon skoru"
              display={
                <span className="inline-flex items-center gap-2">
                  <GradeBadge score={score} size="sm" /> {gradeLabel(q.grade)}
                </span>
              }
              value={score}
              min={0}
              max={100}
              step={1}
              onChange={setScore}
              hint={["0 (E)", "100 (A)"]}
            />
            <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 p-3">
              <div>
                <Label htmlFor={ids.verified}>Karbon verisi doğrulanmış</Label>
                <p className="text-xs text-muted-foreground">Doğrulanmamış veri yeşil indirim almaz</p>
              </div>
              <Switch id={ids.verified} checked={verified} onCheckedChange={setVerified} />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Standart ve yeşil iskonto karşılaştırması</CardTitle>
              <CardDescription>
                İskonto tutarı = tutar × yıllık oran × vade / 365
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FinancingComparison amount={amount} days={days} quote={q} />
            </CardContent>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Karne ölçeği</CardTitle>
              </CardHeader>
              <CardContent>
                <GradeScale current={q.grade} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Banka açısından</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Faiz geliri (yeşil)</span>
                  <span className="tabular font-medium">{formatTL(q.greenDiscount)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Verilen yeşil indirim</span>
                  <span className="tabular font-medium">{formatTL(q.saving)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">İndirim oranı</span>
                  <span className="tabular font-medium">
                    {q.standardDiscount > 0 ? formatPercent((q.saving / q.standardDiscount) * 100) : "%0"}
                  </span>
                </div>
                <DemoNote>
                  Yeşil indirim, doğrulanmış düşük karbonlu portföyün daha düşük geçiş riski ve yeşil fonlama
                  maliyetiyle karşılanır (varsayım).
                </DemoNote>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

function SliderField({
  id,
  label,
  display,
  value,
  min,
  max,
  step,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  display: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  hint: [string, string];
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <span className="tabular text-sm font-semibold text-brand-dark">{display}</span>
      </div>
      <Slider
        id={id}
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(v[0])}
        aria-label={label}
      />
      <div className="flex justify-between text-[11px] text-muted-foreground">
        <span>{hint[0]}</span>
        <span>{hint[1]}</span>
      </div>
    </div>
  );
}
