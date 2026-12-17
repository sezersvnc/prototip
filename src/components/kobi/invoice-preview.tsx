"use client";

import { useState } from "react";
import { ChevronDown, FileCode, Leaf } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { addDays, formatDate, formatKg, formatNumber, formatTL, formatTon } from "@/lib/format";
import { KDV_RATE, type InvoiceLine, type InvoiceTotals } from "@/lib/invoice";
import { COMPANIES, type Customer } from "@/lib/mock-data";
import { buildUblXml } from "@/lib/ubl";
import { cn } from "@/lib/utils";

export function InvoicePreview({
  no,
  uuid,
  date,
  dueDays,
  customer,
  lines,
  totals,
  draft,
  xmlDefaultOpen = false,
}: {
  no: string;
  uuid: string;
  date: string;
  dueDays: number;
  customer: Customer;
  lines: InvoiceLine[];
  totals: InvoiceTotals;
  draft?: boolean;
  xmlDefaultOpen?: boolean;
}) {
  const supplier = COMPANIES.anadoluCelik;
  const dueDate = addDays(date, dueDays);
  return (
    <div className="space-y-3">
      <div className="rounded-xl border bg-white text-sm">
        <div className="flex items-start justify-between gap-3 border-b p-4">
          <div>
            <p className="text-xs text-muted-foreground">e-Fatura · TİCARİ FATURA · SATIŞ</p>
            <p className="tabular font-mono font-semibold">{no}</p>
            {draft && <p className="text-[11px] text-amber-700">Taslak – numara gönderimde kesinleşir</p>}
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <p>Düzenleme: {formatDate(date)}</p>
            <p>Vade: {formatDate(dueDate)}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 border-b p-4 text-xs">
          <div>
            <p className="text-muted-foreground">Satıcı</p>
            <p className="font-medium">{supplier.name}</p>
            <p className="text-muted-foreground">VKN {supplier.vkn}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Alıcı</p>
            <p className="font-medium">{customer.name}</p>
            <p className="text-muted-foreground">VKN {customer.vkn}</p>
          </div>
        </div>
        <div className="space-y-2 p-4">
          {lines.length === 0 && <p className="text-xs text-muted-foreground">Henüz ürün satırı yok.</p>}
          {lines.map((l, i) => (
            <div key={`${l.productId}-${i}`} className="flex items-start justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="font-medium">{l.name}</p>
                <p className="tabular text-muted-foreground">
                  {formatNumber(l.qty, l.qty % 1 ? 2 : 0)} {l.unit} × {formatTL(l.unitPrice)}
                </p>
                <p className="tabular text-amber-800">Karbon: {formatKg(l.carbonKg)}</p>
              </div>
              <p className="tabular shrink-0 font-medium">{formatTL(l.amount)}</p>
            </div>
          ))}
          <div className="tabular space-y-1 border-t pt-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Mal/hizmet toplamı</span>
              <span>{formatTL(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">KDV (%{KDV_RATE})</span>
              <span>{formatTL(totals.vat)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold">
              <span>Ödenecek tutar</span>
              <span>{formatTL(totals.total)}</span>
            </div>
          </div>
        </div>
        {/* Katma Karbon ek alanı */}
        <div className="m-3 mt-0 rounded-lg border border-amber-300 bg-amber-50 p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-950">
            <Leaf className="size-3.5" aria-hidden /> Karbon bilgisi · ek belge (KARBON_BEYANI)
          </p>
          <div className="mt-2 flex items-end justify-between gap-3">
            <dl className="tabular space-y-0.5 text-xs text-amber-950/80">
              <div className="flex gap-2">
                <dt>Tedarikçiden devralınan:</dt>
                <dd className="font-medium">{formatTon(totals.upstreamKg, 2)}</dd>
              </div>
              <div className="flex gap-2">
                <dt>Kendi üretim:</dt>
                <dd className="font-medium">{formatTon(totals.ownKg, 2)}</dd>
              </div>
            </dl>
            <p className="tabular text-2xl font-semibold text-amber-950">
              {formatTon(totals.carbonKg, 1, false)} <span className="text-sm">t CO₂e</span>
            </p>
          </div>
        </div>
      </div>
      <XmlPreview
        defaultOpen={xmlDefaultOpen}
        no={no}
        uuid={uuid}
        date={date}
        dueDate={dueDate}
        customer={customer}
        lines={lines}
        totals={totals}
      />
    </div>
  );
}

function XmlPreview({
  defaultOpen,
  ...args
}: {
  defaultOpen: boolean;
  no: string;
  uuid: string;
  date: string;
  dueDate: string;
  customer: Customer;
  lines: InvoiceLine[];
  totals: InvoiceTotals;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const xml = open ? buildUblXml({ ...args, supplier: COMPANIES.anadoluCelik }) : [];
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-xl border bg-white">
      <CollapsibleTrigger className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium">
        <FileCode className="size-4 text-brand" aria-hidden />
        UBL-TR XML önizlemesi
        <span className="ml-1 rounded bg-amber-100 px-1.5 text-[11px] font-medium text-amber-900">karbon alanları vurgulu</span>
        <ChevronDown className={cn("ml-auto size-4 transition-transform", open && "rotate-180")} aria-hidden />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="max-h-96 overflow-auto border-t bg-[#0f1b15] py-2 font-mono text-[11px] leading-5 text-emerald-50">
          {xml.map((l, i) => (
            <div
              key={i}
              className={cn(
                "flex gap-3 px-3 whitespace-pre",
                l.carbon && "border-l-2 border-amber-400 bg-amber-400/15 text-amber-100",
              )}
            >
              <span className="w-6 shrink-0 text-right text-white/30 select-none">{i + 1}</span>
              <span>{l.text}</span>
            </div>
          ))}
        </div>
        <p className="border-t px-4 py-2 text-[11px] text-muted-foreground">
          Karbon; fatura notu, ek belge (AdditionalDocumentReference) ve satır bazında ek ürün özelliği
          (AdditionalItemProperty) olarak taşınır. Mevcut e-fatura akışını bozmayan sadeleştirilmiş bir örnektir.
        </p>
      </CollapsibleContent>
    </Collapsible>
  );
}
