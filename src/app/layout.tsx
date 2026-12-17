import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { DemoLayer } from "@/components/demo/demo-layer";
import { PrototypeBanner } from "@/components/layout/prototype-banner";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "Katma Karbon – Karbon e-faturası",
    template: "%s · Katma Karbon",
  },
  description:
    "Para faturayla akıyor, karbon da faturayla aksın. Karbon verisi doğru ve düşük olan firma daha ucuz finansman alsın. (TEKNOFEST Finansal Teknolojiler prototipi – tüm veriler örnektir.)",
};

export const viewport: Viewport = {
  themeColor: "#0e3b26",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <TooltipProvider>
          <PrototypeBanner />
          {children}
          <DemoLayer />
          <Toaster position="top-center" richColors closeButton />
        </TooltipProvider>
      </body>
    </html>
  );
}
