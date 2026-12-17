import type { ReactNode } from "react";
import { PanelShell } from "@/components/layout/panel-shell";

export default function KobiLayout({ children }: { children: ReactNode }) {
  return <PanelShell role="kobi">{children}</PanelShell>;
}
