import type { Metadata } from "next";
import { KobiDashboard } from "@/components/kobi/kobi-dashboard";

export const metadata: Metadata = { title: "KOBİ – Gösterge paneli" };

export default function Page() {
  return <KobiDashboard />;
}
