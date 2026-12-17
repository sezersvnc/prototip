// UBL-TR 1.2 e-fatura XML önizlemesi (sadeleştirilmiş).
// Karbon bilgisi; ek belge (AdditionalDocumentReference), fatura notu ve
// satır bazında ek ürün özelliği (AdditionalItemProperty) olarak taşınır.

import type { Company, Customer } from "./mock-data";
import type { InvoiceLine, InvoiceTotals } from "./invoice";
import { KDV_RATE } from "./invoice";

export interface XmlLine {
  text: string;
  /** Katma Karbon'un eklediği satır mı? (önizlemede vurgulanır) */
  carbon: boolean;
}

const n2 = (n: number) => n.toFixed(2);

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function buildUblXml(args: {
  no: string;
  uuid: string;
  date: string;
  dueDate: string;
  supplier: Company;
  customer: Customer;
  lines: InvoiceLine[];
  totals: InvoiceTotals;
}): XmlLine[] {
  const { no, uuid, date, dueDate, supplier, customer, lines, totals } = args;
  const out: XmlLine[] = [];
  const add = (text: string, carbon = false) => out.push({ text, carbon });

  add(`<?xml version="1.0" encoding="UTF-8"?>`);
  add(`<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"`);
  add(`  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"`);
  add(`  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">`);
  add(`  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>`);
  add(`  <cbc:CustomizationID>TR1.2</cbc:CustomizationID>`);
  add(`  <cbc:ProfileID>TICARIFATURA</cbc:ProfileID>`);
  add(`  <cbc:ID>${no}</cbc:ID>`);
  add(`  <cbc:CopyIndicator>false</cbc:CopyIndicator>`);
  add(`  <cbc:UUID>${uuid}</cbc:UUID>`);
  add(`  <cbc:IssueDate>${date}</cbc:IssueDate>`);
  add(`  <cbc:InvoiceTypeCode>SATIS</cbc:InvoiceTypeCode>`);
  add(
    `  <cbc:Note>KATMA KARBON: Bu faturadaki ürünlerin gömülü karbonu ${n2(totals.carbonKg)} kgCO2e'dir.</cbc:Note>`,
    true,
  );
  add(`  <cbc:DocumentCurrencyCode>TRY</cbc:DocumentCurrencyCode>`);
  add(`  <cbc:LineCountNumeric>${lines.length}</cbc:LineCountNumeric>`);
  add(`  <!-- Katma Karbon: karbon beyanı ek belge olarak taşınır -->`, true);
  add(`  <cac:AdditionalDocumentReference>`, true);
  add(`    <cbc:ID>KK-${no}</cbc:ID>`, true);
  add(`    <cbc:IssueDate>${date}</cbc:IssueDate>`, true);
  add(`    <cbc:DocumentTypeCode>KARBON_BEYANI</cbc:DocumentTypeCode>`, true);
  add(`    <cbc:DocumentType>KatmaKarbon/v0.1</cbc:DocumentType>`, true);
  add(
    `    <cbc:DocumentDescription>ToplamKarbon=${n2(totals.carbonKg)} kgCO2e; TedarikcidenDevralinan=${n2(totals.upstreamKg)}; KendiUretim=${n2(totals.ownKg)}; Yontem=FaaliyetxEmisyonFaktoru; Dogrulama=YZ-OnKontrol</cbc:DocumentDescription>`,
    true,
  );
  add(`  </cac:AdditionalDocumentReference>`, true);
  add(`  <cac:AccountingSupplierParty>`);
  add(`    <cac:Party>`);
  add(`      <cac:PartyIdentification><cbc:ID schemeID="VKN">${supplier.vkn}</cbc:ID></cac:PartyIdentification>`);
  add(`      <cac:PartyName><cbc:Name>${esc(supplier.name)}</cbc:Name></cac:PartyName>`);
  add(`      <cac:PostalAddress><cbc:CityName>${esc(supplier.city)}</cbc:CityName></cac:PostalAddress>`);
  add(`    </cac:Party>`);
  add(`  </cac:AccountingSupplierParty>`);
  add(`  <cac:AccountingCustomerParty>`);
  add(`    <cac:Party>`);
  add(`      <cac:PartyIdentification><cbc:ID schemeID="VKN">${customer.vkn}</cbc:ID></cac:PartyIdentification>`);
  add(`      <cac:PartyName><cbc:Name>${esc(customer.name)}</cbc:Name></cac:PartyName>`);
  add(`      <cac:PostalAddress><cbc:CityName>${esc(customer.city)}</cbc:CityName></cac:PostalAddress>`);
  add(`    </cac:Party>`);
  add(`  </cac:AccountingCustomerParty>`);
  add(`  <cac:PaymentTerms><cbc:PaymentDueDate>${dueDate}</cbc:PaymentDueDate></cac:PaymentTerms>`);
  add(`  <cac:TaxTotal>`);
  add(`    <cbc:TaxAmount currencyID="TRY">${n2(totals.vat)}</cbc:TaxAmount>`);
  add(`    <cac:TaxSubtotal>`);
  add(`      <cbc:TaxableAmount currencyID="TRY">${n2(totals.subtotal)}</cbc:TaxableAmount>`);
  add(`      <cbc:TaxAmount currencyID="TRY">${n2(totals.vat)}</cbc:TaxAmount>`);
  add(`      <cbc:Percent>${KDV_RATE}</cbc:Percent>`);
  add(`      <cac:TaxCategory><cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>`);
  add(`    </cac:TaxSubtotal>`);
  add(`  </cac:TaxTotal>`);
  add(`  <cac:LegalMonetaryTotal>`);
  add(`    <cbc:LineExtensionAmount currencyID="TRY">${n2(totals.subtotal)}</cbc:LineExtensionAmount>`);
  add(`    <cbc:TaxExclusiveAmount currencyID="TRY">${n2(totals.subtotal)}</cbc:TaxExclusiveAmount>`);
  add(`    <cbc:TaxInclusiveAmount currencyID="TRY">${n2(totals.total)}</cbc:TaxInclusiveAmount>`);
  add(`    <cbc:PayableAmount currencyID="TRY">${n2(totals.total)}</cbc:PayableAmount>`);
  add(`  </cac:LegalMonetaryTotal>`);
  lines.forEach((l, i) => {
    add(`  <cac:InvoiceLine>`);
    add(`    <cbc:ID>${i + 1}</cbc:ID>`);
    add(`    <cbc:Note>KARBON: ${n2(l.carbonKg)} kgCO2e (${n2(l.intensity)} kgCO2e/${l.unitCode})</cbc:Note>`, true);
    add(`    <cbc:InvoicedQuantity unitCode="${l.unitCode}">${l.qty}</cbc:InvoicedQuantity>`);
    add(`    <cbc:LineExtensionAmount currencyID="TRY">${n2(l.amount)}</cbc:LineExtensionAmount>`);
    add(`    <cac:Item>`);
    add(`      <cbc:Name>${esc(l.name)}</cbc:Name>`);
    add(`      <cac:AdditionalItemProperty>`, true);
    add(`        <cbc:Name>KarbonYogunlugu_kgCO2e_${l.unitCode}</cbc:Name>`, true);
    add(`        <cbc:Value>${n2(l.intensity)}</cbc:Value>`, true);
    add(`      </cac:AdditionalItemProperty>`, true);
    add(`      <cac:AdditionalItemProperty>`, true);
    add(`        <cbc:Name>TedarikcidenDevralinanKarbon_kgCO2e</cbc:Name>`, true);
    add(`        <cbc:Value>${n2(l.upstreamKg)}</cbc:Value>`, true);
    add(`      </cac:AdditionalItemProperty>`, true);
    add(`    </cac:Item>`);
    add(`    <cac:Price><cbc:PriceAmount currencyID="TRY">${n2(l.unitPrice)}</cbc:PriceAmount></cac:Price>`);
    add(`  </cac:InvoiceLine>`);
  });
  add(`</Invoice>`);
  return out;
}
