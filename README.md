# PatiKozmos — önizleme vitrini

“Birlikte, daha iyi bir hayat.” Onaylı mint & fildişi tasarımın (`design-kit/reference/approved-design.png`) gerçek, duyarlı web sayfası olarak uygulanmış hâli.

## Çalıştırma

```bash
npm install
npm run dev        # geliştirme sunucusu
npm run build      # dist/ üretir
npm test           # öneri, sepet ve katalog birim testleri (node:test)
npm run check      # JS sözdizimi kontrolü (projede ayrı bir linter yapılandırması yok)
npm start          # dist/ klasörünü server.js ile $PORT (varsayılan 4173) üzerinde sunar
npm run images     # design-kit/assets PNG'lerinden public/images teslim kopyalarını yeniden üretir (Python + Pillow)
```

## Yapı

- `design-kit/` — sahibin onayladığı görsel paket: özgün PNG/SVG katmanlar, referans görsel, prompt ve hareket/yerleşim notları. Özgün dosyalar değiştirilmez.
- `scripts/build-images.py` — saydamlığı koruyarak AVIF/WebP (+ PNG/JPEG yedeği) üretir; yalnızca tamamen saydam kenar boşluklarını kırpar.
- `index.html` — sayfa iskeleti; `<!--pic ...-->` işaretleri derlemede çoklu formatlı `<picture>` etiketlerine çevrilir (`vite.config.js`). Bütün yazılar canlı HTML'dir.
- `src/data.js` — tek doğruluk kaynağı: ürünler, görsel boyutları, kategoriler, etiketler.
- `src/recommend.js` — Pati Rutini öneri mantığı (tür zorunlu, öncelik eşleşmesi, ritim sıralaması).
- `src/cart.js` — localStorage tabanlı yerel sepet.
- `src/motion.js` — tek rAF zamanlayıcılı hafif hareket: hero imleç derinliği, şerit kaydırma paralaksı, kart eğimi, düğme parıltısı, görünüme girişte yerleşme.
- `src/main.js` — katalog ve kategori filtresi (GSAP Flip), ürün detayı, sepet çekmecesi, arama, favoriler, rutin seçici, bülten doğrulaması.
- `src/styles.css` — tasarım sistemi ve bileşenler (ayrıntılar `DESIGN.md`).
- `panel/index.html`, `src/panel/` — **Pati Paneli** (`/panel/`): müşteriler için ücretsiz, hesapsız takip uygulaması. `logic.js` saf yardımcılar (tarih, tekrar, öğün bölme, seri, .ics üretimi, yedek doğrulama), `store.js` yerel veri deposu (`patikozmos-panel-v1`), `panel.js` arayüz, `panel.css` stiller.
- `public/manifest.webmanifest`, `public/sw.js`, `public/icons/app-*.png` — paneli telefona “uygulama” olarak eklemek ve çevrimdışı açmak için PWA dosyaları.
- `tests/` — birim testleri (`npm test`).

## Pati Paneli

- **Bugün:** günlük rutin listesi (düzenlenebilir), ilerleme halkası ve seri, yürüyüş/oyun sayacı (sayfa kapansa da sürer), son 7 gün grafiği, yaklaşan hatırlatıcılar, türe uygun seçki kısayolları.
- **Hatırlatıcı:** aşı, parazit, bakım vb.; tekrarlayanlar “Yapıldı” ile sonraki tarihe geçer; tek tek ya da toplu `.ics` olarak telefon takvimine aktarılır (sabah 09:00 uyarılı).
- **Öğün:** paketteki/veterinerin önerdiği günlük miktarı 1–4 öğüne ve saatlere böler; öğünler Bugün listesine eklenir. Panel miktar önermez.
- **Kimlik:** sahibinin telefonu ve notuyla yazdırılabilir kayıp kartı.
- **Dostlar:** birden fazla evcil hayvan, fotoğraf (cihazda küçültülür), kilo takibi ve grafiği, JSON yedek alma/yükleme, tüm verileri silme.
- Ana sayfada menü bağlantısı, tanıtım bölümü ve altbilgi bağlantısı vardır. Panelden mağazaya `/?urun=<id>` (ürün ayrıntısı) ve `/#sepet` (sepet) bağlantıları açılır.

## Railway

`railway.json` hazır: derleme `npm run build`, başlatma `npm start` (`node server.js`, `$PORT` kullanır, IPv4+IPv6 dinler). Depo Railway'e GitHub üzerinden bağlı; her `git push` otomatik yayınlanır.

## Önizleme sınırları

Fiyatlar örnektir. Sepet ve favoriler yalnızca tarayıcıda tutulur; ödeme, kargo, stok ve sipariş servisi yoktur. Bülten formu yalnızca adres biçimini doğrular; hiçbir sunucuya gönderim yapmaz. Ürünlerin malzeme, ölçü ve bakım bilgileri üretici verisi gelene kadar “teyit bekliyor” olarak gösterilir.

Pati Paneli verileri yalnızca o tarayıcıda tutulur; hesap, senkronizasyon ve anlık bildirim yoktur (hatırlatmalar takvim dosyasıyla telefona aktarılır). Panel veteriner tavsiyesi yerine geçmez.
