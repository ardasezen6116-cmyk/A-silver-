# V3 doğrulama raporu

Node 24.24.0, npm 11.6.2, Google Chrome 159.0.8154.113, Playwright 1.66.1 ve Lighthouse 13.9.1 kullanıldı. Browser plugin not available. Browser becerisi listelenmediği için projenin Playwright testleri çalıştırıldı. Yerel adres http://127.0.0.1:4321/ ve tarayıcı testlerinde ayrı bir geçici port kullanıldı.

| Kontrol | Sonuç |
| --- | --- |
| Kurulum | Kilit dosyasıyla npm ci çevrimdışı önbellekten 179 paket kurdu. |
| npm run build, lint, type-check | Geçti. 2 ürün ve 8 dizin adayı sayfa üretildi. Favoriler ile 404 ayrıca var. |
| npm test | 6 birim ve 2 entegrasyon testi geçti. 7/7 JPEG aynı. |
| İzole yayın kipi | Onaysız tek katalog reddedildi. Ayrı geçici dizinde kurgusal test ürünü için canonical, Open Graph, Product/Offer, robots ve sitemap denetlendi. Önizleme ürünü ile fotoğrafı çıkmadı. |
| npm run e2e | 360, 390, 430, 768, 1024, 1440 ve 1920 px geçti. Chrome mobil benzetimi ve masaüstü. |
| Sayfa ve erişim | Başlık ve içerik var. Boş ana alan, hata katmanı, yatay taşma, konsol uyarısı veya hata gözlenmedi. Menü odağı Escape ile geri döndü. Başlık ve gezinme erişilebilirlik ağacı incelendi. |
| Görsel kanıt | .qa altında her genişlikte ana, katalog, iki detay ve editoryal yakalama. Depoya eklenmez. Mobilde damla ve başlık ayrımı, fotoğraf yüklenmesi ve Türkçe glifler denetlendi. |
| Ölçek | Gerçek kayıtları değiştirmeden Playwright rotasında 120 kart, GÜMÜŞ araması ve yüzük kategorisi ile 40 sonuç. Artan ilk fiyat 1, azalan 118. Bu değerler yalnız testtedir. |
| Hata yolları | Bozuk favori verisi, karşılaştırmada geçersiz yanıt, 404, boş kategori, eşleşmeyen sorgu ve eksik satın alma bağlantısı sınandı. |
| GitHub Actions | .github/workflows/catalog.yml main dalında. Bağlı GitHub aracı sorgulanan commit'ler için çalışma kaydı döndürmedi. Uzak CI başarısı doğrulanmadı. |

## Etkileşimler

Ana sayfa → vitrin ileri/geri → bileklik boş durumu → filtre temizleme → kolye → aramada YESIL → öneri ve sonuç → favori → yenileme → detay → küçük açı seçimi → ok tuşları → tam ekran → büyütme → dokunarak kaydırma → karşılaştırma → favoriden çıkarma. Rehber sayfaları da açıldı.

Shopier mağazası Chrome’da HTTP 200 ile hata sayfasına yönlendi. [1041](https://www.shopier.com/s/notfound/1041) listelenen ürün olmadığını bildiriyor. Canlı ürün, varyasyon ön seçimi ve satış doğrulanamadı. İzole denemede bağlantı renk ve ölçüye göre değişti. Tarayıcı isteği yerel taklit yanıtla karşılandı. Satın alma yapılmadı.

## Lighthouse laboratuvar ölçümleri

Yerel statik çıktı, Chrome headless, varsayılan mobil simülasyon ve ayrıca masaüstü ön ayarı. Her satır tek ölçümdür. Gerçek kullanıcı dağılımı veya alan adı puanı değildir.

| Sayfa | Performans | Erişilebilirlik | İyi uygulamalar | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ana sayfa, mobil | 100 | 100 | 100 | 66 | 1,80 sn | 0,0096 | 0 ms |
| Ana sayfa, masaüstü | 99 | 100 | 100 | 66 | 0,90 sn | 0,0009 | 0 ms |
| Yeşil kolye, mobil | 100 | 100 | 100 | 66 | 1,88 sn | 0,0006 | 0 ms |
| Mavi kolye, mobil | 99 | 100 | 100 | 66 | 2,10 sn | 0,0055 | 0 ms |

Başlangıç mobil ana sayfa LCP 2,18 sn, CLS 0. İlk ürün ölçümünde yeşil kapak 282 kB ve LCP 3,30 sn idi. Uyarlanabilir WebP ile 2,40 sn, mobil AVIF ve 160 px küçük fotoğraflarla 1,88 sn ölçüldü. Mavi kolye 2,63 sn'den 2,10 sn'ye indi. Ana sayfa ölçümleri son ürün kapağı iyileştirmesinden önce yapıldı.

Önizleme noindex,nofollow ve robots.txt ile engelli olduğundan is-crawlable başarısız. Alan adı ve onaylı ürün olmadan bu engel kaldırılmadı. Gerçek kullanıcı INP ve CrUX verisi yok. TBT, INP ölçümü değildir. WCAG 2.2 AA uygunluğu, ekran okuyucu, fiziksel telefon, Safari ve Firefox ayrıca denetlenmelidir.

İlk mevcut sürüm testinde 1024 px sayfa yüklemesi 4,5 saniyelik genel süreyi aştı. Gezinme için 20 sn, kontroller için 8 sn ayrıldı. Son turda tüm genişlikler ve akışlar geçti.
