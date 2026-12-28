# A Silver proje rehberi

Önce [şartnameyi](docs/PROJECT_REQUIREMENTS.md), ardından [son kararları](docs/DECISIONS.md) ve [durumu](docs/PROJECT_STATUS.md) oku. Sonraki açık kullanıcı talimatı önceki kararı değiştirir. Türkçe iletişim kur. Önemli ticari ve görsel kararları seçenek, gerekçe, serbest yanıt ve erteleme sunarak kullanıcıya bırak. Onay beklerken bağımsız geliştirmeyi sürdür.

## Tasarım

- Product-first. Önce takının formu, parıltısı ve işçiliği. Fotoğraf, tipografi ve boşluk birlikte değerlendirilir. Mevcut tasarımın bütünlüğünü koru.
- Hybrid Sculptural Design tek sistemdir. Açık ve sıcak nötr arayüz, koyu ürün fotoğrafları, kontrollü ışık ve gerçek derinlik. Hareket kullanıcıya hizmet etsin. Yapay parlama, jenerik kartlar, rozetler, uydurma sosyal kanıt veya kampanya ekleme.
- Ürün fotoğraflarına hiçbir yazı, fiyat, filigran, logo veya buton gömme. Orijinali değiştirme. Taş sayısı, bağlantı, geometri, oran ve renk korunmalı. Açılar tek kayıtta kalmalı.
- Şimdilik yalnızca gerçek fotoğraflar. Tek yetişkin kadın modelli hero ileride onay bekliyor. Yüz ikincil kalır. Diğer model kullanımı seçici, farklı ten tonlarına açık. Yapay görseli doğrulanmış ürün kaynağı sayma.
- Tam sayfa referansı elde edilmeden eşleşme iddiasında bulunma. Yerleşim, marka yazısı, yazı tipleri ve tonlar önizlemedir.

## İçerik ve iş modeli

- Veri girişi yalnızca Codex ile manuel. Ürün ekleme için [yönetim rehberini](docs/PRODUCT_MANAGEMENT.md) izle. Kaynak kodu ürün başına çoğaltma.
- Kullanıcının vermediği ad, fiyat, hikâye, malzeme, tür, ölçü, stok, bağlantı veya ticari vaat üretme. Çok satan ve yeni bilgisi doğrulanmalı.
- Satış yalnızca doğrulanmış tekil Shopier hedefinden. Sepet, ödeme, üyelik, yönetim paneli ve otomatik eşitleme yok. Varyasyon aktarımı varsayma.
- Yerel Git kaydıyla sınırlı kal. Kullanıcı yeni izin vermedikçe uzak depoya gönderme, yayınlama, analitik ekleme veya ücretli hizmet başlatma. Mevcut dosya ve Git değişikliklerini koru.
- Her değişikliğin ardından build, lint, type-check, test ve e2e çalıştır. Tarayıcıda yedi genişliği, ürün sadakatini, kırpmayı, klavyeyi, hataları ve boş durumları denetle. Test verisini müşteri kataloğundan ayır. Açık riskleri raporla.
