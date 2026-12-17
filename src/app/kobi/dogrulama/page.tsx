import type { Metadata } from "next";
import { VerificationView } from "@/components/kobi/verification-view";

export const metadata: Metadata = { title: "KOBİ – Doğrulama uyarıları" };

export default function Page() {
  return <VerificationView />;
}
