# Ürün sadakati

Önceki sohbetin yedi WebP önizlemesi ile bilgisayardaki aynı adlı JPEG dosyalarının içeriği ve sırası karşılaştırıldı. Kaynak adlarının kökü “WhatsApp Image 2026-12-26 at 21.25.38” şeklindedir.

| Kaynak son eki | Değiştirilmeden kopyalandığı yer | Kayıt ve sıra |
| --- | --- | --- |
| Eki yok, (1), (2) | originals/1.jpeg, 2.jpeg, 3.jpeg | p02, galeri sırası 2, 3, 1 |
| (3), (4), (5), (6) | originals/4.jpeg, 5.jpeg, 6.jpeg, 7.jpeg | p01, galeri sırası 4, 5, 6, 7 |

Her JPEG 1200 × 1600 px. Galeri altındaki orijinal bağlantısı o anki kareyi açar. Kaynak ve dist/originals kopyaları yedi dosyada bayt düzeyinde eşit. Görüntüleme için parlaklık, kontrast ve kırpma CSS ile uygulanıyor. Işık farklılığı ticari renk garantisi oluşturmaz. Boyut ve sıkıştırma türevleri ayrı dosyalardır.

Yerleşik üretim denemelerinde mavi kolyede dört yuvarlak detay ve mavi uç korunmuş görünse de yaprak şekilleri ile ara halkalar farklılaşmıştı. Yeşil kolyede kanat ve damla genel görünümü benzerdi. Orta bağlantı, taşların araları ve oranları doğrulanamadı. İki deneme de site dışında kaldı. Hiçbir taş türü çıkarımı yapılmadı.

Yeni girişte aynı ürünün farklı açılarını birleştir. Kesin dizi, motif, zincir, renk, ölçek ve bağlantı karşılaştırması yap. İlk fotoğraf gerçek ve doğrulanmış olmalı. Görsel üzerindeki yazıyı, insan modelinde teması ve yedi ekran boyutunda görünürlüğü ayrıca denetle. Onaysız çekimleri satışa açma.

## p02 editoryal kompozisyonu

Üç yeni giydirme denemesinde merkezin küçük taş dizilimi ve halka ayrıntıları birebir doğrulanamadı. Bu denemeler siteye konmadı. Son kompozisyonda yerleşik ImageGen ile takısız bir stüdyo sahnesi hazırlandı. Orijinal 2.jpeg içindeki zincir, iki kanat, merkez ve damla, fotoğrafın dış sınırı maskelenerek tek katman halinde yerleştirildi. Katmanın tamamı aynı oranda ölçeklendi, 3 derece döndürüldü. Kontrast, parlaklık ve temas gölgesi uygulandı. Gerçek ölçü ve modeldeki fiziksel oturuş doğrulanmış değildir.

Yazısız ana dosya assets/editorial/kanat-model.png, boyutu 3072 × 2048. Türevler 960 ve 1920 px WebP olarak üretilir. Ana sayfa #editoryal bölümündeki kısa metin data/products.json içindeki editorialStory alanından gelir. Tüm kaynak JPEG’ler ve ürün galerisi korunur.

## V3 denetimi

Önceki kayıtlar tarihçedir. Kanat-model.png artık vitrinin ilk karesidir. Yeşil taşların iki kanadı, parlak merkez, ince bağlantı ve saydam damla özgün 2.jpeg ile karşılaştırıldı. Telefonda 900 px AVIF kadraj, diğer ekranlarda 960 veya 1920 px WebP gelir. Orijinal tasarımın ışığını ve tonunu korumak amacıyla model katmanına ek CSS parlaklığı uygulanmaz.

Mavi stüdyo sahnesinde takı yoktur. scripts/editorial.ts 4.jpeg çekimindeki zincir, dört açık renkli yuvarlak detay, yapraklar ve mavi damlayı aynı maskeyle alır. Formu çizmez. Tek oranla küçültür, ışık ve temas gölgesi ekler. İlk incelemede sol zincirin başlangıcı boyun dışına taşıyordu. Maskenin sınırı omuz çizgisine çekildi. Türev dist/media/mavi-model.webp yeniden üretilebilir.

Her iki kompozisyon için kaynak JPEG ile kayıt eşleştirmesi ve dosya özeti denetlenir. Maskeler ve ışık düzenlemesi nedeniyle modelde fiziksel ölçü, tüm bağlantı sınırları ve renk eşleşmesi mutlak olarak doğrulanamaz. İki görselin de satış ortamına çıkması editorial dizisinde ilgili kare için approved değerinin ayrıca true yapılmasına bağlıdır. Katalog ve yakınlaştırma yalnız gerçek çekimlerden türetilir. 7/7 kaynak JPEG derleme sonunda bayt düzeyinde aynı çıktı.
