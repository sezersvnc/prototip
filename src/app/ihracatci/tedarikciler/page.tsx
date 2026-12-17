import type { Metadata } from "next";
import { SupplierNetwork } from "@/components/ihracatci/supplier-network";

export const metadata: Metadata = { title: "İhracatçı – Tedarikçi ağı" };

export default function Page() {
  return <SupplierNetwork />;
}
