import type { Metadata } from "next";
import { IssuedInvoices } from "@/components/kobi/issued-invoices";

export const metadata: Metadata = { title: "KOBİ – Kesilen faturalar" };

export default function Page() {
  return <IssuedInvoices />;
}
