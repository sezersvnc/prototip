"use client";

import { useMemo } from "react";
import { runValidationRules } from "@/lib/carbon";
import { KOBI_INCOMING_INVOICES, KOBI_MONTHLY } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";

/** Kural tabanlı doğrulama sonuçları (statik mock veriden bir kez hesaplanır) */
export const KOBI_RULE_ALERTS = runValidationRules(KOBI_MONTHLY, KOBI_INCOMING_INVOICES);

export function useKobiAlerts() {
  const resolved = useAppStore((s) => s.resolvedAlerts);
  const invoices = useAppStore((s) => s.issuedInvoices);
  return useMemo(() => {
    const open = KOBI_RULE_ALERTS.filter((a) => a.severity !== "basarili" && !resolved.includes(a.id));
    const pendingInvoices = invoices.filter((i) => i.verification === "bekliyor" || i.verification === "uyari");
    return { open, pendingInvoices, openCount: open.length + pendingInvoices.length };
  }, [resolved, invoices]);
}
