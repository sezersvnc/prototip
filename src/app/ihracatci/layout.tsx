import type { ReactNode } from "react";
import { PanelShell } from "@/components/layout/panel-shell";

export default function IhracatciLayout({ children }: { children: ReactNode }) {
  return <PanelShell role="ihracatci">{children}</PanelShell>;
}
