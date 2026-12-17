import type { Metadata } from "next";
import { ApplicationsView } from "@/components/banka/applications-view";

export const metadata: Metadata = { title: "Banka – Finansman başvuruları" };

export default function Page() {
  return <ApplicationsView />;
}
