# PatiKozmos — önizleme vitrini

“Her patinin bir yörüngesi var.” Bir evcil dostun gününü (sabah → oyun → yürüyüş → öğün → akşam) izleyen, hikâye odaklı pet-care vitrini.

## Çalıştırma

```bash
npm install
npm run dev        # geliştirme sunucusu
npm run build      # dist/ üretir
npm start          # derlenmiş sürümü $PORT (varsayılan 4173) üzerinde sunar
```

## Yapı

- `index.html` — sayfa iskeleti; `<!--pic ...-->` işaretleri derlemede yerel, çoklu formatlı `<picture>` etiketlerine çevrilir (`vite.config.js`).
- `src/data.js` — ürünler, görsel boyutları, kategoriler ve günün anları.
- `src/recommend.js` — rutin seçici puanlama mantığı.
- `src/cart.js` — localStorage tabanlı yerel sepet.
- `src/main.js` — katalog, filtreler, ürün diyaloğu, sepet çekmecesi, bülten doğrulaması, hikâye ilerlemesi.
- `src/styles.css` — tasarım sistemi (renk, tipografi, boşluk, köşe) ve tüm bileşenler.
- `public/images` — yerel görseller (avif/webp/jpg, 640–1600 px).

## Önizleme sınırları

Fiyatlar örnektir. Sepet yalnızca tarayıcıda tutulur; ödeme, kargo, stok ve sipariş servisi yoktur. Bülten formu yalnızca adres biçimini doğrular; hiçbir sunucuya gönderim yapmaz.
