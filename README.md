# A Silver

Türkçe takı vitrini. [Özel kaynak depo](https://github.com/ardasezen6116-cmyk/A-silver-) · [Durum](docs/PROJECT_STATUS.md) · [Testler](docs/TEST_REPORT.md) · [Kararlar](docs/DECISIONS.md)

İki kolye, yedi gerçek fotoğraf, iki editoryal kompozisyon. Ürünlerin ticari bilgileri henüz doğrulanmadı. Yerel önizlemede fiyat ve satın alma kapalı. Site internette yayında değil.

## Yerel çalışma

Node.js 24.12 veya üzeri ve npm gerekir. Tarayıcı testleri Google Chrome kullanır. GitHub hesabının bu özel depoya erişimi olmalı.

```sh
git clone https://github.com/ardasezen6116-cmyk/A-silver-.git
cd A-silver-
npm ci
npm run dev
```

[Önizlemeyi aç](http://127.0.0.1:4321/). Sunucu yalnızca bu cihazda dinler. Kaynak, katalog ve görsel değişikliğinden sonra sayfayı yenile. Betik değişirse sunucuyu yeniden başlat. Durdurmak için Ctrl+C kullan. Bu Mac'teki kurulu kopyayı proje klasöründe `./Baslat.command` ile yeniden başlatabilirsin. npm sistem yolunda yoksa bu komut uygulamanın Node çalıştırıcısını da arar.

## Test ve üretim

```sh
npm run build
npm run lint
npm run type-check
npm test
npm run e2e
npm run preview
```

Önce derle. Entegrasyon testleri dist kopyalarını okur. Playwright geçici bir port ve .qa klasörü kullanır. Son komut [statik önizlemeyi](http://127.0.0.1:4322/) açar. GitHub Actions aynı denetimleri çalıştırmak için yapılandırıldı. Web yayını adımı yok.

## Düzenleme

`npm run product -- <slug> <kategori>` ile taslak ekle. Yer tutucular yerine gerçek değerleri gir. Kategoriler bileklik, kolye, yuzuk. [Ürün rehberini](docs/PRODUCT_MANAGEMENT.md) izle. Kayıtlar data/products.json içinde, fotoğraflar originals altında tutulur. Model görselleri ve soyut sahneler assets/editorial içindedir.

- src/model.ts veri, arama ve satış kurallarını, src/components.ts HTML'i, src/info.ts rehberleri, src/style.css görünümü, src/client.ts etkileşimleri yönetir.
- scripts/build.ts ve scripts/editorial.ts statik sayfaları ve görsel türevleri üretir. scripts/server.ts yalnızca yerel kullanım içindir.
- [Mimari](docs/ARCHITECTURE.md) · [Tasarım](docs/DESIGN_SYSTEM.md) · [Görsel sadakat](docs/IMAGE_INTEGRITY.md) · [Yayın kontrolü](docs/DEPLOYMENT.md)
