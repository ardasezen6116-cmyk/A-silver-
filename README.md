# A Silver

Türkçe, yerel takı vitrini. İki kolye ve yedi açı içerir. Adlar yerine görsel tarifleri kullanılır. Fiyat ve satın alma kapalıdır. [Proje durumu](docs/PROJECT_STATUS.md) · [Testler](docs/TEST_REPORT.md) · [Kararlar](docs/DECISIONS.md)

## Bu Mac’te açma

Çalışan sunucu için [yerel ana sayfa](http://127.0.0.1:4321/) bağlantısını kullanın. Sunucu kapalıysa proje klasöründe `./Baslat.command` çalıştırın. Durdurmak için terminalde Ctrl+C kullanın. Başlatıcı önce PATH içindeki Node'u, yoksa bu Mac'teki ChatGPT uygulamasının Node çalıştırıcısını arar. Mevcut kurulumda bağımlılıklar hazır. Dosyaları doğrudan file protokolüyle açmayın.

## Temiz kurulum

Node.js 24.12 veya üzeri, npm ve tarayıcı testleri için Google Chrome gerekir. Bu Mac'te npm sistem yolunda bulunmadığından ilk kurulum çalışma alanındaki npm 11.6.2 ile yapıldı. Başka bir bilgisayarda proje kökünde çalıştırın.

```sh
npm ci
npm run dev
```

Sunucu yalnızca 127.0.0.1 üzerinde dinler. Kaynak, veri veya fotoğraf değiştiğinde yeniden üretir. Sayfayı yenileyin. Derleyici ve sunucu betiklerinin kendisi değişirse süreci yeniden başlatın.

## Doğrulama

```sh
npm run build
npm run lint
npm run type-check
npm test
npm run e2e
npm run preview
```

Son komut statik dist klasörünü 4322 portundan sunar. Testler ayrı geçici bir portla çalışır. Playwright görüntüleri varsayılan olarak .qa dizinine yazar. Ana sayfa açıkken mobil denetim için `npx lighthouse http://127.0.0.1:4321/ --chrome-flags="--headless" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=.qa/lighthouse.json`.

## Ürün ekleme

`npm run product -- <benzersiz-slug> <kategori>` komutunda açılı parantezli yerleri gerçek değerlerle değiştirin. Kategoriler bileklik, kolye ve yuzuk. Komut taslak ekler. Orijinalleri originals dizinine kopyalayın. data/products.json kaydını [ürün rehberine](docs/PRODUCT_MANAGEMENT.md) göre tamamlayın. Fiyat, stok ve bağlantılar manuel yönetilir.

## Dosya haritası

- src/model.ts veri kuralları ve arama, src/components.ts şablonlar, src/info.ts rehberler, src/style.css görünüm, src/client.ts etkileşimler.
- scripts/build.ts statik üretim ve görseller, scripts/server.ts yerel sunucu, scripts/product.ts taslak ekleme.
- originals değişmez fotoğraflar, data/products.json katalog, tests izole kontroller.
- docs tasarım ve teknik kayıtlar. [Yayın kontrolü](docs/DEPLOYMENT.md) ayrıca okunmalı.

Uzak depo bağlantısı [A-silver-](https://github.com/ardasezen6116-cmyk/A-silver-). Bu teslim yalnızca yerel Git kaydıdır.
