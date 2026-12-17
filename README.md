# Katma Karbon – Karbon e-faturası prototipi

> **Para faturayla akıyor, karbon da faturayla aksın.**

Katma Karbon, her e-faturaya satılan ürünün karbon değerini (kg CO₂e) ekleyen bir finansal teknoloji fikridir. Karbon, tedarik zinciri boyunca **KDV gibi** devredilir:

```
Demir Hurda Ltd.  →  Anadolu Çelik Profil A.Ş.  →  Ege Makine A.Ş.  →  Müller Maschinen GmbH (AB)
     0,3 t                  1,9 t                      2,4 t                SKDM beyanı
```

- Firma, kendi karbonunu elektrik / doğalgaz / mazot faturalarından hesaplar (**faaliyet × emisyon faktörü**), tedarikçiden gelen karbonu ekler ve toplamı sattığı ürünün faturasına yazar.
- Kural tabanlı bir "yapay zekâ" doğrulaması, beyan edilen karbonu enerji ve hammadde faturalarıyla karşılaştırır.
- Doğrulanmış ve düşük karbonlu faturalar bankada **daha düşük iskontoyla** finanse edilir (karbon karnesi A–E).
- İhracatçı, AB Sınırda Karbon Düzenleme Mekanizması (SKDM / CBAM) raporunu gerçek tedarikçi verisiyle tek tıkla oluşturur.

Bu depo, TEKNOFEST Finansal Teknolojiler yarışması için hazırlanmış **yalnızca arayüzden oluşan, tıklanabilir bir prototiptir**. Backend, veritabanı, API anahtarı veya ortam değişkeni yoktur; tüm veriler örnek amaçlıdır ve tüm firma adları kurgusaldır.

## Sayfalar

| Yol | İçerik |
| --- | --- |
| `/` | Açılış: slogan, animasyonlu "Nasıl çalışır?" zinciri, faydalar, "Neden şimdi?" |
| `/giris` | Rol seçimi (KOBİ, İhracatçı, Banka) ve "Demo hesabıyla gir" |
| **KOBİ / Tedarikçi** – Anadolu Çelik Profil A.Ş. | |
| `/kobi` | Gösterge paneli: aylık karbon, karbon karnesi (A–E + puan), finansman tasarrufu, aylık trend |
| `/kobi/gelen-faturalar` | Enerji ve hammadde faturaları; miktar, emisyon faktörü, hesaplanan karbon; "tedarikçiden gelen karbon" etiketi |
| `/kobi/fatura-kes` | Fatura formu, satır bazında otomatik karbon, e-fatura önizlemesi, karbon alanları vurgulu UBL-TR XML önizlemesi |
| `/kobi/kesilen-faturalar` | Kesilen faturalar, önizleme ve "Erken ödeme al" |
| `/kobi/finansman` | Standart ve yeşil iskonto karşılaştırması ("Karbon karneniz sayesinde X TL tasarruf") |
| `/kobi/dogrulama` | Yapay zekâ doğrulama uyarıları ve fatura bazında kontrol |
| **Büyük şirket / İhracatçı** – Ege Makine A.Ş. | |
| `/ihracatci` | Kapsam 3 özeti: kategori grafiği, gerçek veri / tahmin oranı |
| `/ihracatci/tedarikciler` | Tedarikçi ağı, karbon karneleri, veri durumu, "Tedarikçi davet et" |
| `/ihracatci/tedarik-zinciri` | Seçilen ürünün (ör. CNC Tezgâhı) karbon ağacı |
| `/ihracatci/skdm-raporu` | SKDM / AB raporu tablosu, "Rapor oluştur" (önizleme + demo XML indirme), tasarruf kartı |
| **Banka** – Örnek Bank | |
| `/banka` | Finansman başvuruları; Onayla / Reddet |
| `/banka/hesaplayici` | Tutar, vade ve karbon skoru kaydırıcılarıyla iskonto hesaplayıcı |
| `/banka/portfoy` | Portföy toplamı, ortalama karbon skoru, finanse edilen emisyonlar, grafikler |

Her sayfada sağ altta **Demo Senaryosu** düğmesi ve sol menüde **Demo verilerini sıfırla** bulunur.

## Yerelde çalıştırma

Gereksinim: Node.js 20.9 veya üstü.

```bash
npm install
npm run dev
```

Tarayıcıda <http://localhost:3000> adresini açın.

Diğer komutlar:

```bash
npm run build   # üretim derlemesi
npm run start   # derlenmiş sürümü çalıştırır
npm run lint    # ESLint
```

## Vercel'e yükleme

Ek ayar veya ortam değişkeni gerekmez.

1. Projeyi bir GitHub deposuna gönderin:
   ```bash
   git add .
   git commit -m "Katma Karbon prototipi"
   git branch -M main
   git remote add origin https://github.com/<kullanici>/<depo>.git
   git push -u origin main
   ```
2. <https://vercel.com/new> adresinde **Import Git Repository** ile depoyu seçin.
3. Framework olarak **Next.js** otomatik algılanır; ayarları değiştirmeden **Deploy**'a basın.

## Demo senaryosunu 1 dakikada gösterme

1. Herhangi bir sayfada sağ alttaki **Demo Senaryosu** düğmesine basın, "Başlamadan önce demo verilerini sıfırla" kutusu işaretliyken **Senaryoyu başlat**'a tıklayın.
2. **Adım 1 – Hurdacı (≈10 sn):** KOBİ'nin gelen faturalarında Demir Hurda'nın 6 t hurda faturası vurgulanır: **0,3 t CO₂e** "tedarikçiden gelen karbon".
3. **Adım 2 – Çelik (≈15 sn):** Fatura formu hazır gelir. Karbon kutusunda "gelen 0,3 t + kendi 1,6 t = **1,9 t**" görünür. **Faturayı gönder**'e basın.
4. **Adım 3 – Doğrulama (≈10 sn):** **Doğrulamayı çalıştır**'a basın; yapay zekâ kontrolü enerji faturalarıyla karşılaştırır, sapma +%0,8 → **Doğrulandı**.
5. **Adım 4 – Banka (≈10 sn):** Örnek Bank başvuruyu görür: A karnesi, %36 yerine %33. **Finansmanı onayla** → 1.250 TL tasarruf.
6. **Adım 5 – SKDM (≈15 sn):** Ege Makine panelinde **Raporu oluştur**'a basın; SKDM raporu tek tıkla açılır: CNC Tezgâhı **2,4 t CO₂e / adet**, gerçek veriyle tahmini **29.765 €** tasarruf.

Adımlar arasında panelin **İleri / Geri** düğmeleri veya klavyedeki ← / → tuşlarıyla geçilir. Her adım ilgili panele geçer ve ilgili bölümü sarı çerçeveyle vurgular. Panel küçültülebilir.

## Teknoloji

- Next.js (App Router) + TypeScript + Tailwind CSS
- shadcn/ui (Radix), lucide-react ikonları
- Recharts (grafikler), framer-motion (animasyonlar)
- Zustand + localStorage (demo durumunun tarayıcıda saklanması)

## Klasör yapısı

```
src/
  app/                 Sayfalar (/, /giris, /kobi/*, /ihracatci/*, /banka/*)
  components/
    banka/ ihracatci/ kobi/   Panel bileşenleri
    charts/            Ortak grafik parçaları (Grafik/Tablo geçişi, açıklama, ipucu)
    demo/              Demo senaryosu (adımlar, panel, vurgulama)
    landing/ login/    Açılış ve giriş
    layout/            Panel iskeleti, kenar menüsü, prototip bandı
    shared/            Rozetler, karne ölçeği, finansman karşılaştırması
    ui/                shadcn/ui bileşenleri
  hooks/               Doğrulama uyarıları
  lib/
    mock-data.ts       Tüm örnek veriler (firmalar, faturalar, başvurular, ürünler)
    carbon.ts          Karbon hesapları, karne, iskonto, doğrulama kuralları
    invoice.ts         Fatura oluşturma ve doğrulama
    ubl.ts             UBL-TR XML önizlemesi
    format.ts          Türkçe sayı, para ve tarih biçimleri
  store/               Zustand durumları (uygulama ve demo)
```

## Notlar

- Emisyon faktörleri (elektrik 0,44 kg CO₂e/kWh, doğalgaz 2,0 kg CO₂e/m³, mazot 2,7 kg CO₂e/L), iskonto oranları, karne eşikleri, SKDM varsayılan değerleri ve 78 €/t karbon fiyatı **demo değerleridir**; arayüzde de böyle belirtilir.
- Demo tarihi 17.12.2026 olarak sabittir; veriler 2026 yılına aittir.
- Prototipte e-fatura GİB'e iletilmez, e-posta gönderilmez, dosyalar yalnızca tarayıcıda oluşturulur.
- `AGENTS.md`, yapay zekâ kodlama asistanları için Next.js tarafından oluşturulan bir yönerge dosyasıdır.
