# Teknik mimari

## Karar

[Node.js 24 TypeScript desteği](https://nodejs.org/docs/latest-v24.x/api/typescript.html) ile çalışan küçük bir statik üretici, tarayıcıya HTML, CSS, iki ES modülü, yerel WOFF2 ve yerel resimler verir. Node tipleri çalışırken kaldırır. Ayrı tsc denetimi zorunludur. TypeScript derleyicisi tarayıcı modüllerini üretir. [Node test yürütücüsü](https://nodejs.org/docs/latest-v24.x/api/test.html) model testlerini çalıştırır.

[Astro statik üretimi](https://docs.astro.build/en/guides/on-demand-rendering/), [koleksiyonları](https://docs.astro.build/en/guides/content-collections/) ve [görsel hattı](https://docs.astro.build/en/guides/images/) da değerlendirildi. Bu katalogda tek veri dosyası, ortak sayfa şablonları ve tek editör var. Küçük üreticiyle şablon, önizleme kuralları ve JPEG arşivi doğrudan yönetilebiliyor. Bedeli, veri doğrulama ve geliştirme sunucusunun proje içinde bakımı. Çok editörlü çalışma veya sık dinamik güncelleme ortaya çıkarsa yeniden değerlendirilmeli.

## Akış

1. data/products.json kayıtları tip ve çalışma zamanı kurallarıyla yönetilir. Aynı kimlik, adres, SKU, fotoğraf ve yinelenen tekil hedef denetlenir. Taslaklar dışarı çıkmaz.
2. [Sharp çıktı API’si](https://sharp.pixelplumbing.com/api-output/) ile 160, 400, 800 ve 1200 genişlikli WebP, her ürünün ilk açısı ve vitrin için mobil AVIF üretilir. Genişletme yapılmaz. Verilen dosyalar 1200 × 1600. Kaynaklar korunur. Ara dosyalar .cache içindedir.
3. Sayfalar önce işlem kimliğine özgü bir ara dizinde üretilir. Tamamlanan çıktı dist dizinine geçer. Yalnızca dist servis edilir. Script ve JSON kaynakları doğrudan sunulmaz.
4. Filtreler normalize edilmiş kart metnini işler. Sıralama fiyatı olmayanları sona alır. Arama, kategori ve sıra adres satırına yansır. Karşılaştırma ve anlık arama aynı compare.json dizinini ilk talepte yükler. Eşleşen ilk dört ürün gösterilir. Gönderim tüm sonuçları açar. Sıra değişmediğinde kartlar yeniden eklenmez.
5. [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) içinde as-fav ve as-compare anahtarlarıyla yalnız ürün kimliği listeleri tutulur. Cihazlar arası eşitleme yoktur. Depolama reddedilirse uyarı gösterilir. Tarayıcı geçmişinde arama parametreleri bulunabilir.

Satış Shopier’e ait. A Silver'ın sunucu veritabanına, ödeme API’sine, oturum yönetimine veya sürekli çalışan uygulama sunucusuna ihtiyacı yok. Yerel test sunucusu halka açık dağıtım için tasarlanmadı.

## SEO

[Google ürün işaretlemesi](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) doğrultusunda ürün adı, açıklama, görsel ve doğrulanan teklif alanları kullanılır. Değerlendirme veya puan türetilmez. Alan adı olmadığında yerel sayfalar noindex kalır. SITE_URL tanımlandığında yalnız onaylı ürünler, canonical, Open Graph URL, ürün JSON-LD ve gerçek sitemap girdileri üretilir. Favoriler ve 404 indekslenmez.

## V3 teknik kararları

Üretici korundu. Yedi JPEG, iki model sahnesi ve iki soyut yüzey için ek sunucu veya ücretli görsel hizmeti gerekmiyor. Yeni stüdyo kompozisyonu derleme sırasında yerel olarak oluşturulur. Kaynak JPEG değişirse sabit maskenin yanlış ürüne uygulanmaması için işlem durur. Mobil kapak AVIF, diğer açılar uyarlanabilir WebP, büyütme 1200 px ve özgün dosyaya bağlantı kullanır. [İlk görünür görsele yüksek öncelik](https://web.dev/articles/fetch-priority) verilir. Diğer kareler gecikmeli yüklenir.

[GitHub Actions Node.js rehberi](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs) temelinde salt okuma yetkili Ubuntu iş akışı kilitli bağımlılıkları kurar. Build veri doğrulamasını içerir. Birim ve entegrasyon testleri için Node, yedi genişlik için Playwright ve runner üzerindeki Chrome kullanılır. Sunucu yalnız localhost'a bağlanır. CI dağıtım yapmaz.
