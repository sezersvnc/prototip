import type { Metadata } from "next";
import { IncomingInvoices } from "@/components/kobi/incoming-invoices";

export const metadata: Metadata = { title: "KOBİ – Gelen faturalar" };

export default function Page() {
  return <IncomingInvoices />;
}
