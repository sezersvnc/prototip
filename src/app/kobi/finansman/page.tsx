import type { Metadata } from "next";
import { FinancingView } from "@/components/kobi/financing-view";

export const metadata: Metadata = { title: "KOBİ – Finansman" };

export default function Page() {
  return <FinancingView />;
}
