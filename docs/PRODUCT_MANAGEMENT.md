# Ürün yönetimi

## Ekleme

1. Kullanıcıdan gelen ürünün mevcut id, SKU, URL ve fotoğraflarla aynı olup olmadığını inceleyin. Yeni açıysa ilgili photos dizisine ekleyin.
2. Eksik bilgileri tahmin etmeyin. Doğrulanmayan alanları boş bırakın ve kaydın yayın durumunu buna göre ayarlayın.
3. Yeni kayıt için `npm run product -- <slug> <kategori>` çalıştırın. Slug küçük ASCII harf, rakam ve kısa çizgiden oluşur. Kategori anahtarları bileklik, kolye, yuzuk. Tekrar komut vermeden önce data/products.json dosyasını kontrol edin.
4. JPEG, JPG, WebP veya PNG orijinallerini benzersiz sade dosya adlarıyla originals içine kopyalayın. photos listesinin ilk elemanı ana görseldir. Her elemanda file ve açıklayıcı alt gerekir. Düzenlenmiş ve editoryal kayıtlar ayrı tutulur.
5. Önizleme için status alanını preview yapın. Gerçek ad yoksa label yalnız görünüm tarifi olsun. description gözlenebilir ayrıntıyı, story görselden esinlenen kısa metni içerir. İlk iki kayıt seçkiye girer. Her kategorinin ilk fotoğrafı kategori kartında otomatik kullanılır. Fotoğraf türevleri scripts/build.ts tarafından isim ve genişlikle üretilir. Ürün verisine dist yolları yazmayın.
6. Üretim için status published, imageVerified ve contentApproved true, doğrulanmış name, material, description, fiyat, para birimi, stok ve tekil hedef gerekir. Bu durum yereldeki kaydın uygunluğunu belirler. Kendiliğinden internete yükleme yapmaz.
7. Standart testleri çalıştırın. Ürün URL’si, kart, fotoğraf açısı, orijinal dosya, favori, karşılaştırma, mobil kadraj ve Shopier eşleşmesini kontrol edin.

## Alanlar

[src/model.ts](../src/model.ts) tip sözleşmesidir. ID, slug ve SKU değişikliklerini dikkatle yönetin. Favoriler id, arama motoru sayfaları slug kullanır. Fiyat sayısaldır. currency ISO kodu, stock in veya out, bilinmeyen alan null. specs anahtar ve değerleri metindir. colors ve sizes dizileri gerçek seçenekleri taşır. isNew ile bestSeller yalnız doğrulanmışsa açılır. createdAt ve updatedAt ISO tarihleri, seo.title ile seo.description isteğe bağlıdır.

## Shopier

[Mağaza](https://www.shopier.com/SezenSilver16) incelemesinde son adres [1041 hata sayfası](https://www.shopier.com/s/notfound/1041) oldu. HTTP 200 dönmesine rağmen listelenen ürün yoktu. Mağaza bağlantısını ürün yerine kullanmayın.

[Ürün listeleme](https://help.shopier.com/help/urun-listelemek-istiyorum) tekil ürün bağlantısını, [ek seçenekler](https://help.shopier.com/help/urun-listelerken-ek-secenekler-nelerdir) varyasyonları açıklar. Haricî URL ile ön seçim garantisi doğrulanamadı. Kendiniz parametre eklemeyin. Kullanıcıya seçimi Shopier’de tamamlayacağı belirtilir.

shopier nesnesinde url ve verified tutulur. Yalnız güvenli HTTPS, Shopier alan adı ve desteklenen sayısal ürün yolu kabul edilir. Her gerçek bağlantıyı tarayıcıda açın. Son sayfa, mağaza, fotoğraf, ad, fiyat, stok ve seçeneği tek tek karşılaştırdıktan sonra verified işaretleyin. URL kalıbının geçmesi kullanıcı doğrulamasının yerini tutmaz. Başka resmî kalıp gelirse önce doğrulayıp test ekleyin. variants dizisinde color ve/veya size ile ayrıca doğrulanmış shopier hedefi saklanır. Eşleşme yoksa ana ürün sayfası açılır.

Satış kapalıysa bağlantıyı devreye almayın. Fiyat ve stok her değişimde manuel güncellenir. Gizli anahtar, yönetim paneli veya Shopier senkronizasyonu yok.

## Görsel ve satış kontrolleri

Vitrin için kanat-model.png, editoryal alan için mavi-studyo.webp sahneleri kendi fotoğraflarına bağlıdır. Ürün değiştirirken bu dosya adlarını başka ürüne taşımayın. İnceleme sonuçlanana kadar ilgili editorial kaydında approved kullanmayın. Ürün düzeyinde imageVerified ve contentApproved alanları ayrıca gereklidir.

Aynı Shopier ürün numarası farklı URL biçimleriyle başka kayda bağlanamaz. İki varyasyon aynı renk ve ölçü birleşimini paylaşamaz. Bu kurallar mağaza incelemesinin yerine geçmez. V3 incelemesinde mağaza yine 1041 sonucuna yönlendi.
