import type { Metadata } from "next";
import { SkdmReport } from "@/components/ihracatci/skdm-report";

export const metadata: Metadata = { title: "İhracatçı – SKDM / AB raporu" };

export default function Page() {
  return <SkdmReport />;
}
