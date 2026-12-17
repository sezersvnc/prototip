import type { Metadata } from "next";
import { DiscountCalculator } from "@/components/banka/discount-calculator";

export const metadata: Metadata = { title: "Banka – İskonto hesaplayıcı" };

export default function Page() {
  return <DiscountCalculator />;
}
