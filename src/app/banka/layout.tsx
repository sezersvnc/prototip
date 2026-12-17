import type { ReactNode } from "react";
import { PanelShell } from "@/components/layout/panel-shell";

export default function BankaLayout({ children }: { children: ReactNode }) {
  return <PanelShell role="banka">{children}</PanelShell>;
}
