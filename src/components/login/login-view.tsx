"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ArrowLeft, ArrowRight, Building, Check, Factory, Landmark, Lock, LogIn, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_INFO, type Role } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const ROLE_ICONS: Record<Role, LucideIcon> = { kobi: Factory, ihracatci: Building, banka: Landmark };
const ORDER: Role[] = ["kobi", "ihracatci", "banka"];

export function LoginView() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("kobi");
  const userId = useId();
  const passId = useId();
  const info = ROLE_INFO[role];

  return (
    <div className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
      {/* Sol: marka paneli */}
      <aside className="hidden flex-col justify-between bg-brand-dark p-10 text-white lg:flex">
        <Link href="/" aria-label="Ana sayfa">
          <Brand inverted />
        </Link>
        <div>
          <p className="text-3xl leading-tight font-semibold tracking-tight">
            Para faturayla akıyor,
            <br />
            <span className="text-amber-300">karbon da faturayla aksın.</span>
          </p>
          <p className="mt-4 max-w-md text-white/70">
            Bu prototipte gerçek kimlik doğrulama yoktur. Bir rol seçin ve demo hesabıyla doğrudan ilgili panele
            geçin.
          </p>
        </div>
        <p className="text-xs text-white/50">TEKNOFEST Finansal Teknolojiler · Tüm veriler kurgusaldır.</p>
      </aside>

      {/* Sağ: rol seçimi ve form */}
      <main className="flex items-start justify-center bg-page px-4 py-8 sm:py-12 lg:items-center">
        <div className="w-full max-w-lg">
          <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground lg:hidden">
            <ArrowLeft className="size-4" /> Ana sayfa
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-dark">Kurumsal giriş</h1>
          <p className="mt-1 text-sm text-muted-foreground">Hangi rolle devam etmek istiyorsunuz?</p>

          <div role="radiogroup" aria-label="Kullanıcı rolü" className="mt-5 grid gap-3">
            {ORDER.map((r) => {
              const Icon = ROLE_ICONS[r];
              const selected = r === role;
              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setRole(r)}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border bg-white p-4 text-left transition-all",
                    selected ? "border-brand shadow-md ring-2 ring-brand/20" : "hover:border-brand/40",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex size-10 shrink-0 items-center justify-center rounded-lg",
                      selected ? "bg-brand text-white" : "bg-secondary text-brand",
                    )}
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-brand-dark">{ROLE_INFO[r].label}</span>
                      {selected && <Check className="size-4 text-brand" aria-hidden />}
                    </span>
                    <span className="block text-xs font-medium text-amber-700">Örnek: {ROLE_INFO[r].company.name}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{ROLE_INFO[r].description}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <form
            className="mt-6 space-y-4 rounded-xl border bg-white p-5"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(info.home);
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor={userId}>Kullanıcı adı</Label>
              <Input id={userId} value={info.demoUser} readOnly autoComplete="off" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={passId}>Şifre</Label>
              <Input id={passId} type="password" placeholder="Prototipte şifre gerekmez" readOnly autoComplete="off" />
            </div>
            <Button type="submit" size="lg" className="h-11 w-full text-base">
              <LogIn /> Demo hesabıyla gir <ArrowRight />
            </Button>
            <button
              type="button"
              onClick={() => toast.info("Prototipte gerçek giriş yok. “Demo hesabıyla gir” butonunu kullanın.")}
              className="flex w-full items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <Lock className="size-3.5" aria-hidden /> Kurumsal hesapla giriş (yakında)
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
