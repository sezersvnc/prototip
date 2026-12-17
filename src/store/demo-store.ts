// Demo senaryosu (sunum modu) için geçici arayüz durumu – kalıcı değildir.

import { create } from "zustand";

interface DemoState {
  /** Stepper paneli açık mı? */
  open: boolean;
  /** Panel küçültülmüş mü? */
  minimized: boolean;
  /** -1: giriş ekranı, 0–4: adımlar, 5: tamamlandı */
  step: number;
  /** Sayfada vurgulanacak öğenin data-demo-id değeri */
  highlightId: string | null;
  /** SKDM rapor önizleme penceresi */
  reportOpen: boolean;
  setOpen: (open: boolean) => void;
  setMinimized: (m: boolean) => void;
  setStep: (step: number) => void;
  setHighlight: (id: string | null) => void;
  setReportOpen: (open: boolean) => void;
}

export const useDemoStore = create<DemoState>()((set) => ({
  open: false,
  minimized: false,
  step: -1,
  highlightId: null,
  reportOpen: false,
  setOpen: (open) => set(open ? { open, minimized: false } : { open, highlightId: null }),
  setMinimized: (minimized) => set({ minimized }),
  setStep: (step) => set({ step }),
  setHighlight: (highlightId) => set({ highlightId }),
  setReportOpen: (reportOpen) => set({ reportOpen }),
}));

/** Demo şu anda belirli bir adımda mı çalışıyor? */
export function useDemoActive() {
  return useDemoStore((s) => s.open && s.step >= 0 && s.step <= 4);
}
