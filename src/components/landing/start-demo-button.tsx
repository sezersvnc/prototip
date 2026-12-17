"use client";

import { Presentation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemoStore } from "@/store/demo-store";

export function StartDemoButton({ className }: { className?: string }) {
  const setOpen = useDemoStore((s) => s.setOpen);
  const setStep = useDemoStore((s) => s.setStep);
  return (
    <Button
      variant="outline"
      size="lg"
      className={className}
      onClick={() => {
        setStep(-1);
        setOpen(true);
      }}
    >
      <Presentation /> Demo senaryosunu başlat
    </Button>
  );
}
