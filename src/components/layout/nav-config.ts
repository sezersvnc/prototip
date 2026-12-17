import {
  Calculator,
  ChartPie,
  ClipboardList,
  FileCheck,
  FilePlus,
  Globe,
  HandCoins,
  Inbox,
  LayoutDashboard,
  Network,
  ShieldCheck,
  Workflow,
  Briefcase,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/mock-data";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Kenar çubuğunda sayaç gösterilecek mi? */
  badgeKey?: "alerts";
}

export const NAV: Record<Role, NavItem[]> = {
  kobi: [
    { href: "/kobi", label: "Gösterge paneli", icon: LayoutDashboard },
    { href: "/kobi/gelen-faturalar", label: "Gelen faturalar", icon: Inbox },
    { href: "/kobi/fatura-kes", label: "Fatura kes", icon: FilePlus },
    { href: "/kobi/kesilen-faturalar", label: "Kesilen faturalar", icon: FileCheck },
    { href: "/kobi/finansman", label: "Finansman", icon: HandCoins },
    { href: "/kobi/dogrulama", label: "Doğrulama uyarıları", icon: ShieldCheck, badgeKey: "alerts" },
  ],
  ihracatci: [
    { href: "/ihracatci", label: "Kapsam 3 özeti", icon: ChartPie },
    { href: "/ihracatci/tedarikciler", label: "Tedarikçi ağı", icon: Network },
    { href: "/ihracatci/tedarik-zinciri", label: "Tedarik zinciri", icon: Workflow },
    { href: "/ihracatci/skdm-raporu", label: "SKDM / AB raporu", icon: Globe },
  ],
  banka: [
    { href: "/banka", label: "Finansman başvuruları", icon: ClipboardList },
    { href: "/banka/hesaplayici", label: "İskonto hesaplayıcı", icon: Calculator },
    { href: "/banka/portfoy", label: "Portföy", icon: Briefcase },
  ],
};

/** Demo senaryosunda "şu an buradasınız" etiketi için sayfa adları */
export function pageLabel(pathname: string) {
  for (const items of Object.values(NAV)) {
    const hit = items.find((i) => i.href === pathname);
    if (hit) return hit.label;
  }
  return null;
}
