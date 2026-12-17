import type { Metadata } from "next";
import { PortfolioView } from "@/components/banka/portfolio-view";

export const metadata: Metadata = { title: "Banka – Portföy" };

export default function Page() {
  return <PortfolioView />;
}
