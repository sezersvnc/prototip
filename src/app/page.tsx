import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building,
  Calculator,
  Factory,
  FileText,
  Globe,
  Landmark,
  Leaf,
  Plus,
  Equal,
  Receipt,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { CarbonFlow } from "@/components/landing/carbon-flow";
import { StartDemoButton } from "@/components/landing/start-demo-button";
import { Button } from "@/components/ui/button";

const BENEFITS = [
  {
    icon: Building,
    title: "Büyük şirket / İhracatçı",
    lead: "Kapsam 3 ve SKDM için gerçek veri",
    points: [
      "Tedarikçilerden gelen karbon her faturayla otomatik birikir",
      "Ürün bazında gömülü karbon: SKDM raporu tek tıkla",
      "Yüksek AB varsayılan değerleri yerine gerçek veri → daha az sertifika maliyeti",
    ],
  },
  {
    icon: Factory,
    title: "KOBİ / Tedarikçi",
    lead: "Karbon karnesi = daha ucuz finansman",
    points: [
      "Elektrik, doğalgaz ve yakıt faturalarından karbon otomatik hesaplanır",
      "Ek yazılım yok: karbon, zaten kesilen e-faturaya eklenir",
      "Doğrulanmış ve düşük karbon → erken ödemede indirimli iskonto",
    ],
  },
  {
    icon: Landmark,
    title: "Banka",
    lead: "Ölçülebilir yeşil portföy",
    points: [
      "Fatura bazında doğrulanmış karbon verisiyle risk ve fiyatlama",
      "Karne notuna göre 0,5–3 puan yeşil iskonto",
      "Finanse edilen emisyonları portföy düzeyinde raporlama",
    ],
  },
];

const WHY_NOW = [
  {
    icon: Globe,
    title: "AB Sınırda Karbon Düzenlemesi (SKDM / CBAM)",
    text: "AB'ye ihracat yapan firmalar ürün bazında gömülü emisyon verisi sunmak zorunda. Gerçek veri yoksa yüksek varsayılan değerler uygulanıyor.",
  },
  {
    icon: Scale,
    title: "Türkiye Emisyon Ticaret Sistemi",
    text: "Türkiye'de Emisyon Ticaret Sistemi'nin pilot dönemi başladı. Karbonun bir fiyatı oluşuyor ve ölçüm ihtiyacı tedarik zincirine yayılıyor.",
  },
  {
    icon: Receipt,
    title: "e-Fatura altyapısı hazır",
    text: "Türkiye'de şirketlerin neredeyse tamamı e-fatura kesiyor. Yeni bir sistem kurmak yerine mevcut fatura akışına tek bir alan ekliyoruz.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col bg-white">
      {/* Üst menü */}
      <header className="sticky top-(--banner-h) z-40 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
          <Link href="/" aria-label="Katma Karbon ana sayfa">
            <Brand />
          </Link>
          <nav className="ml-auto hidden items-center gap-6 text-sm text-muted-foreground md:flex" aria-label="Sayfa bölümleri">
            <a href="#nasil-calisir" className="hover:text-foreground">Nasıl çalışır?</a>
            <a href="#faydalar" className="hover:text-foreground">Kime ne fayda?</a>
            <a href="#neden-simdi" className="hover:text-foreground">Neden şimdi?</a>
          </nav>
          <Button asChild className="ml-auto md:ml-0">
            <Link href="/giris">Giriş Yap</Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-secondary/70 to-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-brand ring-1 ring-brand/20">
                <Sparkles className="size-3.5" aria-hidden /> TEKNOFEST · Finansal Teknolojiler
              </span>
              <h1 className="mt-5 text-4xl leading-[1.1] font-semibold tracking-tight text-brand-dark sm:text-5xl">
                Para faturayla akıyor,{" "}
                <span className="relative whitespace-nowrap">
                  <span className="relative z-10">karbon da</span>
                  <span className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded bg-amber-300/70" aria-hidden />
                </span>{" "}
                faturayla aksın.
              </h1>
              <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
                Katma Karbon, her e-faturaya satılan ürünün karbon değerini (kg CO₂e) ekler. Karbon, tedarik zinciri
                boyunca KDV gibi devredilir. Karbon verisi doğru ve düşük olan firma daha ucuz finansman alır.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-12 px-6 text-base">
                  <Link href="/giris">
                    Giriş Yap <ArrowRight />
                  </Link>
                </Button>
                <StartDemoButton className="h-12 px-6 text-base" />
              </div>
            </div>

            {/* Örnek karbonlu e-fatura kartı */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 -z-0 rounded-3xl bg-brand/5" aria-hidden />
              <div className="relative rounded-2xl border bg-white p-5 shadow-xl">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">e-Fatura · TİCARİ FATURA</p>
                    <p className="tabular font-mono text-sm font-semibold">ACP2026000000122</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-600/20">
                    <BadgeCheck className="size-3.5" aria-hidden /> Doğrulandı
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Satıcı</p>
                    <p className="font-medium">Anadolu Çelik Profil A.Ş.</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Alıcı</p>
                    <p className="font-medium">Ege Makine A.Ş.</p>
                  </div>
                </div>
                <div className="mt-4 rounded-lg bg-muted/60 p-3 text-xs">
                  <div className="flex justify-between">
                    <span>Çelik profil HEA 200 · 5 t</span>
                    <span className="tabular">169.000,00 TL</span>
                  </div>
                  <div className="mt-1 flex justify-between text-muted-foreground">
                    <span>KDV %20</span>
                    <span className="tabular">33.800,00 TL</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t pt-2 font-semibold">
                    <span>Toplam</span>
                    <span className="tabular">202.800,00 TL</span>
                  </div>
                </div>
                <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-950">
                    <Leaf className="size-3.5" aria-hidden /> Karbon bilgisi (ek belge)
                  </p>
                  <div className="mt-2 flex items-end justify-between gap-3">
                    <div className="text-xs text-amber-950/80">
                      <p>Tedarikçiden gelen: 0,3 t</p>
                      <p>Kendi üretim: 1,6 t</p>
                    </div>
                    <p className="text-2xl font-semibold text-amber-950">
                      1,9 <span className="text-sm">t CO₂e</span>
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-brand px-3 py-2 text-xs text-white">
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingDown className="size-3.5" aria-hidden /> Yeşil iskonto: %36 → %33
                  </span>
                  <span className="font-semibold">1.250 TL tasarruf</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Nasıl çalışır */}
        <section id="nasil-calisir" className="scroll-mt-28 border-t bg-page py-16">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-sm font-semibold text-amber-700">Nasıl çalışır?</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-brand-dark sm:text-3xl">
              Karbon, tedarik zinciri boyunca faturayla birikir
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Her firma tedarikçisinden gelen karbonu alır, kendi ürettiği karbonu ekler ve sattığı ürünle birlikte
              müşterisine devreder. Tıpkı KDV gibi.
            </p>
            <div className="mt-10">
              <CarbonFlow />
            </div>

            <div className="mt-12 grid items-center gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <FormulaBox
                icon={FileText}
                title="Gelen karbon"
                text="Hammadde e-faturasındaki karbon (ör. hurda: 0,3 t)"
              />
              <FormulaSign icon={Plus} />
              <FormulaBox
                icon={Calculator}
                title="Kendi karbonun"
                text="Faaliyet miktarı × emisyon faktörü (elektrik, doğalgaz, mazot faturalarından)"
              />
              <FormulaSign icon={Equal} />
              <FormulaBox
                icon={Receipt}
                title="Devredilen karbon"
                text="Sattığın ürünün e-faturasına eklenir (ör. 1,9 t)"
                highlight
              />
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-white p-4 text-sm text-muted-foreground ring-1 ring-border">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
              <p>
                <span className="font-medium text-foreground">Yapay zekâ doğrulaması:</span> Beyan edilen karbon,
                firmanın kendi enerji ve hammadde faturalarıyla karşılaştırılır; tutarsızlık varsa uyarı çıkar.
                Doğrulanmış ve düşük karbonlu faturalar bankada indirimli iskontoyla finanse edilir.
              </p>
            </div>
          </div>
        </section>

        {/* Faydalar */}
        <section id="faydalar" className="scroll-mt-28 py-16">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-sm font-semibold text-amber-700">Kime ne fayda sağlıyor?</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-brand-dark sm:text-3xl">
              Üç taraf, tek fatura akışı
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.title} className="flex flex-col rounded-2xl border bg-white p-6 shadow-sm">
                    <span className="inline-flex size-11 items-center justify-center rounded-xl bg-secondary text-brand">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-brand-dark">{b.title}</h3>
                    <p className="text-sm font-medium text-amber-700">{b.lead}</p>
                    <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                      {b.points.map((p) => (
                        <li key={p} className="flex gap-2">
                          <BadgeCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Neden şimdi */}
        <section id="neden-simdi" className="scroll-mt-28 border-t bg-page py-16">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-sm font-semibold text-amber-700">Neden şimdi?</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-brand-dark sm:text-3xl">
              Karbon verisi artık ticaretin parçası
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {WHY_NOW.map((w) => {
                const Icon = w.icon;
                return (
                  <div key={w.title} className="rounded-2xl bg-white p-6 ring-1 ring-border">
                    <Icon className="size-6 text-brand" aria-hidden />
                    <h3 className="mt-3 font-semibold text-brand-dark">{w.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{w.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Son çağrı */}
        <section className="py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 rounded-3xl bg-brand-dark px-6 py-12 text-center text-white">
            <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
              Rolünüzü seçin, paneli keşfedin
            </h2>
            <p className="max-w-xl text-white/75">
              KOBİ, ihracatçı veya banka olarak demo hesabıyla girin. Tüm veriler örnektir ve tarayıcınızda saklanır.
            </p>
            <Button asChild size="lg" className="h-12 bg-amber-400 px-8 text-base text-amber-950 hover:bg-amber-300">
              <Link href="/giris">
                Giriş Yap <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Katma Karbon · TEKNOFEST Finansal Teknolojiler prototipi · Tüm firma adları ve veriler kurgusaldır.
      </footer>
    </div>
  );
}

function FormulaBox({
  icon: Icon,
  title,
  text,
  highlight,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-xl border border-amber-300 bg-amber-50 p-4"
          : "rounded-xl border bg-white p-4"
      }
    >
      <p className="flex items-center gap-2 font-semibold text-brand-dark">
        <Icon className="size-4 text-brand" /> {title}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function FormulaSign({ icon: Icon }: { icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex justify-center">
      <span className="inline-flex size-8 items-center justify-center rounded-full bg-brand text-white">
        <Icon className="size-4" />
      </span>
    </div>
  );
}
