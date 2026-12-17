"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogOut, Menu, Presentation, RotateCcw, Repeat } from "lucide-react";
import { toast } from "sonner";
import { Brand } from "@/components/layout/brand";
import { NAV } from "@/components/layout/nav-config";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useKobiAlerts } from "@/hooks/use-kobi-alerts";
import { ROLE_INFO, type Role } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { useDemoStore } from "@/store/demo-store";

export function PanelShell({ role, children }: { role: Role; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const info = ROLE_INFO[role];

  return (
    <div className="flex flex-1 bg-page">
      {/* Masaüstü kenar çubuğu */}
      <aside className="sticky top-(--banner-h) hidden h-[calc(100dvh-var(--banner-h))] w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <SidebarContent role={role} />
      </aside>

      {/* Telefon/tablet: açılır menü */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-72 max-w-[85vw] gap-0 border-0 bg-sidebar p-0 pt-(--banner-h) text-sidebar-foreground"
        >
          <SheetTitle className="sr-only">Menü</SheetTitle>
          <SheetDescription className="sr-only">{info.label} paneli gezinme menüsü</SheetDescription>
          <SidebarContent role={role} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-(--banner-h) z-40 flex h-14 items-center gap-3 border-b bg-white/90 px-3 backdrop-blur sm:px-4 lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Menüyü aç"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold text-brand-dark">{info.company.name}</p>
            <p className="truncate text-xs text-muted-foreground">{info.label} paneli · Demo hesabı</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/giris">
                <Repeat /> Rol değiştir
              </Link>
            </Button>
          </div>
        </header>
        <main className="flex-1 px-3 pt-5 pb-28 sm:px-4 lg:px-8 lg:pt-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();
  const info = ROLE_INFO[role];
  const { openCount } = useKobiAlerts();
  const resetAll = useAppStore((s) => s.resetAll);
  const openDemo = useDemoStore((s) => s.setOpen);
  const setDemoStep = useDemoStore((s) => s.setStep);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-5 pb-4">
        <Link href="/" onClick={onNavigate} aria-label="Katma Karbon ana sayfa">
          <Brand inverted />
        </Link>
      </div>
      <div className="mx-3 mb-4 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
        <p className="text-[11px] font-semibold tracking-wide text-amber-300 uppercase">{info.label}</p>
        <p className="mt-0.5 text-sm font-medium text-white">{info.company.name}</p>
        <p className="text-xs text-white/60">{info.company.sector}</p>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Panel menüsü">
        {NAV[role].map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          const badge = item.badgeKey === "alerts" && openCount > 0 ? openCount : null;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active ? "bg-white text-brand-dark shadow-sm" : "text-white/80 hover:bg-white/8 hover:text-white",
              )}
            >
              <Icon
                className={cn("size-4.5 shrink-0", active ? "text-brand" : "text-white/60 group-hover:text-white")}
              />
              <span className="flex-1 truncate">{item.label}</span>
              {badge != null && (
                <span className="rounded-full bg-amber-400 px-1.5 text-[11px] font-semibold text-amber-950">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            setDemoStep(-1);
            openDemo(true);
          }}
          className="flex w-full items-center gap-3 rounded-lg bg-amber-400 px-3 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-300"
        >
          <Presentation className="size-4.5" /> Demo Senaryosu
        </button>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/8 hover:text-white"
        >
          <RotateCcw className="size-4.5" /> Demo verilerini sıfırla
        </button>
        <Link
          href="/giris"
          onClick={onNavigate}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/8 hover:text-white"
        >
          <LogOut className="size-4.5" /> Çıkış / rol değiştir
        </Link>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Demo verileri sıfırlansın mı?</DialogTitle>
            <DialogDescription>
              Kesilen faturalar, finansman başvuruları, onaylar ve davetler ilk hâline döner. Bu işlem yalnızca bu
              tarayıcıdaki örnek verileri etkiler.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Vazgeç</Button>
            </DialogClose>
            <Button
              onClick={() => {
                resetAll();
                setConfirmOpen(false);
                onNavigate?.();
                toast.success("Demo verileri sıfırlandı");
              }}
            >
              <RotateCcw /> Sıfırla
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
