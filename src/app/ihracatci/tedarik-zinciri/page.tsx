import type { Metadata } from "next";
import { SupplyChainView } from "@/components/ihracatci/supply-chain-view";

export const metadata: Metadata = { title: "İhracatçı – Tedarik zinciri" };

export default function Page() {
  return <SupplyChainView />;
}
