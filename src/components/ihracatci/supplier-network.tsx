"use client";

import { useId, useLayoutEffect, useState } from "react";
import { Mail, Send, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { DataStatusBadge, GradeBadge } from "@/components/shared/badges";
import { DemoNote } from "@/components/shared/demo-note";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber, formatTL } from "@/lib/format";
import { COMPANIES } from "@/lib/mock-data";
import { useAppStore } from "@/store/app-store";

const DEFAULT_MESSAGE = `Merhaba,

Ege Makine A.Ş. olarak tedarik zincirimizin karbon verisini e-fatura üzerinden topluyoruz. Katma Karbon platformuna ücretsiz katılarak faturalarınıza karbon bilgisini ekleyebilir, karbon karnenizle bankalardan daha uygun finansman alabilirsiniz.

Saygılarımızla,
Ege Makine A.Ş. Satın Alma`;

export function SupplierNetwork() {
  const suppliers = useAppStore((s) => s.suppliers);
  const inviteSupplier = useAppStore((s) => s.inviteSupplier);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const ids = { name: useId(), email: useId(), category: useId(), message: useId() };

  useLayoutEffect(() => () => setOpen(false), []);

  const counts = {
    dogrulanmis: suppliers.filter((s) => s.status === "dogrulanmis").length,
    beklemede: suppliers.filter((s) => s.status === "beklemede").length,
    yok: suppliers.filter((s) => s.status === "veri-yok" || s.status === "davet-edildi").length,
  };
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const submit = () => {
    if (!name.trim() || !emailValid) return;
    inviteSupplier({ name: name.trim(), email: email.trim(), category: category.trim() });
    toast.success("Davet gönderildi (demo)", {
      description: `${name.trim()} · ${email.trim()} – prototipte gerçek e-posta gönderilmez.`,
    });
    setOpen(false);
    setName("");
    setEmail("");
    setCategory("");
    setMessage(DEFAULT_MESSAGE);
  };

  return (
    <>
      <PageHeader
        title="Tedarikçi ağı"
        description={`${COMPANIES.egeMakine.name} tedarikçilerinin karbon karnesi ve veri durumu`}
        actions={
          <Button onClick={() => setOpen(true)}>
            <UserPlus /> Tedarikçi davet et
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Doğrulanmış veri" value={counts.dogrulanmis} sub="Karbon e-faturayla geliyor" />
        <StatCard label="Beklemede" value={counts.beklemede} sub="Veri geldi, doğrulama sürüyor" />
        <StatCard label="Veri yok / davet edildi" value={counts.yok} sub="Tahmini değer kullanılıyor" />
      </div>

      <Card className="mt-4">
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tedarikçi</TableHead>
                <TableHead>Karbon karnesi</TableHead>
                <TableHead>Veri durumu</TableHead>
                <TableHead className="text-right">Yıllık alım</TableHead>
                <TableHead className="text-right">Devralınan karbon</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {suppliers.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="min-w-52">
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.category}
                      {s.email ? ` · ${s.email}` : ""}
                    </p>
                  </TableCell>
                  <TableCell>
                    <GradeBadge score={s.score} />
                  </TableCell>
                  <TableCell>
                    <DataStatusBadge status={s.status} />
                  </TableCell>
                  <TableCell className="tabular text-right whitespace-nowrap">
                    {s.annualSpend ? formatTL(s.annualSpend, 0) : "–"}
                  </TableCell>
                  <TableCell className="tabular text-right whitespace-nowrap">
                    {s.carbonT ? `${formatNumber(s.carbonT)} t CO₂e` : "–"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <DemoNote className="mt-3">
        Karne notu, tedarikçinin ürün başına karbonunun sektör ortalamasıyla kıyaslanmasıyla hesaplanır.
      </DemoNote>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-4rem)] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="size-4 text-brand" /> Tedarikçi davet et
            </DialogTitle>
            <DialogDescription>Prototip: davet e-postası gönderilmez, tedarikçi listeye “Davet edildi” olarak eklenir.</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor={ids.name}>Firma adı</Label>
              <Input id={ids.name} value={name} onChange={(e) => setName(e.target.value)} placeholder="Örn. Akdeniz Cıvata Ltd." required />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={ids.email}>E-posta</Label>
                <Input
                  id={ids.email}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="satis@firma.example"
                  aria-invalid={email.length > 0 && !emailValid}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={ids.category}>Tedarik kategorisi</Label>
                <Input id={ids.category} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Örn. Bağlantı elemanları" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={ids.message}>Mesaj</Label>
              <Textarea id={ids.message} rows={7} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Vazgeç
              </Button>
              <Button type="submit" disabled={!name.trim() || !emailValid}>
                <Send /> Daveti gönder
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
