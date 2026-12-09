# PatiKozmos — Claude görsel ve animasyon paketi

## Kullanım

1. ZIP'i açın ve bu klasörü Claude'un proje dosyalarına ekleyin.
2. Claude'a önce `CLAUDE_PROMPT.md` dosyasını okutun.
3. `reference/approved-design.png` dosyasının seçilmiş tasarım olduğunu belirtin.
4. Claude mevcut siteyi inceleyerek görselleri ayrı katmanlarda kullanmalı, bütün yazıları HTML olarak yazmalı ve animasyonları CSS/JavaScript ile uygulamalı.

Kısa başlangıç mesajı: “Bu klasördeki CLAUDE_PROMPT.md dosyasını ve onaylı referansı incele. Tasarımı değiştirmeden mevcut projeme uygula; nesneleri ayrı katmanlar halinde, 3D modelleme kullanmadan hafif animasyonlarla hareketlendir. Benimle Türkçe iletişim kur.”

## İçerik

- `assets/`: 16 yazısız PNG. 11 nesne/dekor katmanı gerçek alfa şeffaflığı taşır; 5 dosya arka plan, fotoğraf sahnesi veya kompozisyon kılavuzudur.
- `assets/*.svg`: yazısız logo işareti, arayüz ikonları, alt çizgi/kalp ve ışın çizgileri.
- `asset-manifest.json`: boyutlar, alfa bilgisi, görünür alanlar, kullanım ve katman sırası.
- `CLAUDE_PROMPT.md`: ayrıntılı İngilizce uygulama görevi.
- `docs/MOTION_AND_LAYOUT.md`: nesne–animasyon eşlemesi ve responsive yerleşim.
- `starter/`: canlı HTML yazıları, CSS yüzeyleri ve hafif hareket içeren düzenlenebilir katman demonstrasyonu. Üretim mağazası değildir.
- `checks/`: PNG, SVG, bağımlılık, JavaScript ve ZIP kontrolleri.

## Önemli kullanım ayrımları

`hero-pets-together.png` köpek, kedi ve örtüyü birlikte içerir. Bu dosyayla ayrıca ayrı hayvanları ve örtüyü üst üste koymayın. Ayrı hayvan katmanları alternatif kompozisyonlar içindir.

`text-free-composition.png` bütün yazıları kaldırılmış kompozisyon kılavuzudur. Tek büyük görsel olarak siteye yapıştırmak için değildir. Gerçek arayüz ayrı görseller, HTML metinleri, CSS butonları ve etkileşimlerden oluşmalıdır.

Görseller referansa göre ImageGen ile yeniden hazırlanmıştır; birebir piksel kesimi veya katmanlı PSD değildir. Yumuşak kenarlar ve iç gölgeler amaçlanan açık krem zemin üzerinde değerlendirilmelidir. PNG'lerin şeffaflığını koruyun. Ürün görselleri tasarım varlıklarıdır; gerçek stok, fiyat ve teknik özellik verisi sağlamaz.

`starter/index.html` katmanları görmek için yerel tarayıcıda açılabilir. Başlangıç örneğindeki örnek sepet sayacı yalnızca yerel demonstrasyondur; sipariş veya ödeme oluşturmaz. Üretim sitesi ve backend bu paket hazırlanırken değiştirilmemiştir.
