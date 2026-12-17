import type { Metadata } from "next";
import { Scope3View } from "@/components/ihracatci/scope3-view";

export const metadata: Metadata = { title: "İhracatçı – Kapsam 3 özeti" };

export default function Page() {
  return <Scope3View />;
}
