import type { Metadata } from "next";
import { InvoiceForm } from "@/components/kobi/invoice-form";

export const metadata: Metadata = { title: "KOBİ – Fatura kes" };

export default function Page() {
  return <InvoiceForm />;
}
