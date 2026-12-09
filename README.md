# PatiKozmos — önizleme vitrini

“Her patinin bir yörüngesi var.” Bir evcil dostun gününü (sabah → oyun → yürüyüş → öğün → akşam) izleyen, hikâye odaklı pet-care vitrini.

## Çalıştırma

```bash
npm install
npm run dev        # geliştirme sunucusu
npm run build      # dist/ üretir
npm start          # dist/ klasörünü server.js ile $PORT (varsayılan 4173) üzerinde sunar
```

## Yapı

- `index.html` — sayfa iskeleti; `<!--pic ...-->` işaretleri derlemede yerel, çoklu formatlı `<picture>` etiketlerine çevrilir (`vite.config.js`).
- `src/data.js` — ürünler, görsel boyutları, kategoriler ve günün anları.
- `src/recommend.js` — rutin seçici puanlama mantığı.
- `src/cart.js` — localStorage tabanlı yerel sepet.
- `src/main.js` — katalog, filtreler, ürün diyaloğu, sepet çekmecesi, bülten doğrulaması, hikâye ilerlemesi.
- `src/styles.css` — tasarım sistemi (renk, tipografi, boşluk, köşe) ve tüm bileşenler.
- `public/images` — yerel görseller (avif/webp/jpg, 640–1600 px).

## Deneyim akışı

Şafak (açılış, ufuk çizgisi üzerinde günün beş anı) → Sabah 07:00 → Oyun 10:30 → Yürüyüş 16:00 → Öğün 18:30 → Seçki (katalog) → Rutin seçici → Gece 22:00 (dinlenme, bülten, kapanış).
Hikâye bölümünün arka plan ışığı okunan ana göre değişir; masaüstünde sol alttaki pusula günün saatini gösterir.

## Railway

`railway.json` hazır: derleme `npm run build`, başlatma `npm start` (`node server.js`, `$PORT` kullanır, IPv4+IPv6 dinler). Railway'de "Deploy from GitHub repo" ile bu depoyu bağlarsanız her `git push` otomatik olarak yeniden yayınlanır.

## Önizleme sınırları

Fiyatlar örnektir. Sepet yalnızca tarayıcıda tutulur; ödeme, kargo, stok ve sipariş servisi yoktur. Bülten formu yalnızca adres biçimini doğrular; hiçbir sunucuya gönderim yapmaz.
