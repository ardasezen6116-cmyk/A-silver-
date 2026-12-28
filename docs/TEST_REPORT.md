# Doğrulama · 26 Aralık 2026

Yerel statik derleme, Node 24.24.0, Chrome 159 ve Playwright 1.66.1. Browser plugin not available. İlgili Browser becerisi listelenmediği için standart Playwright kullanıldı. Harici mağaza incelemesi ayrı oturumda yapıldı.

| Kontrol | Sonuç |
| --- | --- |
| npm run build, lint, type-check | Geçti |
| npm test | 5 test geçti. Tekillik, yayın kapısı, Türkçe arama, sıralama, URL ve JSON-LD kuralları kapsandı. |
| npm run e2e | 360, 390, 430, 768, 1024, 1440, 1920 px geçti. Ana sayfa ve detay için her genişlikte ekran görüntüsü alındı. |
| Sayfa kimliği ve görünüm | Beklenen URL ve başlık, dolu ana içerik, yatay taşma ve hata katmanı kontrol edildi. |
| Konsol | Uygulama akışında uyarı ve hata kaydı yok. |
| Menü, arama, boş durum | Mobil menü açıldı, Escape ile odak geri döndü. YESIL araması bir sonuç verdi. Yüzük filtresi boş kaldı. Temizleme iki kaydı geri getirdi. |
| Favoriler | Ekleme, yenileme, favorilere gitme, çıkarma ve boş liste geçti. |
| Detay | Dört ve üç açı, orijinal bağlantı, kapalı satın alma, tam ekran, artı, yön tuşu, dokunmatik kaydırma ve iki öğeli karşılaştırma geçti. |
| Kapasite | Playwright sayfasında bellekte 120 kayıt. GÜMÜŞ ve yüzük ile 40 sonuç. Artan ilk 1, azalan ilk 118. Gerçek kataloğa yazılmadı. Farklı 120 yüksek çözünürlüklü çekimin ağ yükü ölçülmedi. |
| Hedef ve hata | Test varyasyonu ve durdurulan sahte hedefe yeni sekme doğrulandı. Gerçek sipariş veya ödeme yapılmadı. Dört rehber ve HTTP 404 geçti. |
| Tipografi | Latin ve genişletilmiş Latin yüklemesi Türkçe karakter dizisiyle, normal ve italik başlıklarla denetlendi. Paketlerde OFL 1.1 lisansları mevcut. |
| Fotoğraf | Yedi JPEG'in çıktı kopyası birebir eşit. Mobil ve geniş ekran görsel kontrolü yapıldı. |

## Mobil Lighthouse 13.9.1

Chrome başsız, varsayılan mobil simülasyon, http://127.0.0.1:4321/ üzerinden statik dist. İlk LCP 4,35 sn ve performans 85. Kayıtta ilk mobil görsel yaklaşık 210 kB WebP idi. Mobil AVIF yaklaşık 65 kB. Değişiklik sonrası iki koşu LCP 2,10 ve 2,18 sn.

| Son koşu | Ölçüm |
| --- | --- |
| Performans | 99 |
| Erişilebilirlik | 100 |
| İyi uygulamalar | 100 |
| SEO | 66. noindex nedeniyle taranabilirlik denetimi başarısız. |
| LCP | 2,18 sn |
| CLS | 0,0097 |
| TBT | 0 ms |

Gerçek kullanıcı INP veya saha yüzdelikleri ölçülmedi. Otomatik test WCAG uygunluğu kanıtı değildir. Safari, Firefox, fiziksel telefon, ekran okuyucu, gerçek satış yönlendirmesi, tam sayfa referans eşlemesi ve yayın alan adı kontrolü açık.

## Düzeltmeler

Türkçe büyük harf dönüşümü nedeniyle yazı işaretindeki İ için yalnız marka bağlantısının dilini ayırdık. Seçki kartında damlaya alt boşluk verdik. Paralel derlemelere ayrı ara dizinler ayırdık. Geliştirme sürecinin şablon değişikliklerini de yeniden okumasını sağladık. Son yapıda yedi genişliğin tüm akışları geçti.

## Editoryal güncelleme

Ana sayfanın editoryal alanında 960 ve 1920 px WebP türevleri yüklendi. Yedi genişlikte model kadrajı, iki kanat, merkez ve şeffaf damla incelendi. 768 px görünümde fotoğrafın üst ve alt boşlukları giderildi. Fotoğraftan yeşil kolyeye geçiş ve üç gerçek galeri fotoğrafı kontrol edildi. Orijinaller ve çıktıları bayt düzeyinde eşleşiyor. Son derleme, lint, tip denetimi, beş birim testi ve Playwright akışları geçti. Yukarıdaki Lighthouse puanları ilk sürüme aittir.
