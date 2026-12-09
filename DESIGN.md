# PatiKozmos — tasarım sistemi

Kaynak: `design-kit/reference/approved-design.png` (onaylı kompozisyon). Görsel yön değiştirilmez; hareket yalnızca hafif canlandırma içindir.

## Renk
| Rol | Değer |
|---|---|
| Zemin (krem) | `#FBF2E8`, sol üstten açılan `#FFFAF3` ışık |
| Fildişi yüzey | `#FFFDF7 → #FFF5EA → #FBEEE0` |
| Mürekkep (metin) | `#17130F`; ikincil metin `#5E5046` |
| Mint (birincil eylem) | `#E6F0E2 → #C4D8BF → #AFC7AA`; vurgu `#A7C4AD` |
| Açık mint | `#DCE9D9` |
| Koyu mint (odak halkası, seçili) | `#4F6B55` |
| Sıcak gölge | `rgba(113, 83, 53, .20–.42)` |

## Yazı
- Başlık: Rubik Variable 600–700, sıkı harf aralığı (−0.03 … −0.045em). Hero: masaüstünde ~80px, mobilde ~42px.
- Metin: Figtree Variable, 16–17px gövde, 14–16px etiket.

## Aralık, köşe, yükselti
- Aralık: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64.
- Köşe: 14 / 20 / 28 / 36 / kapsül.
- Yükselti (tek sistem): `--e1` (küçük kontrol), `--e2` (kart, kapsül), `--e3` (hover, panel). Her biri üst kenar parlaklığı + sıcak yönlü gölge içerir.

## Katmanlar (hero)
arka mint şerit (z0) → birlikte duran köpek+kedi (z5) → fildişi ön şerit, yalnızca tabanı örter (z8) → Pati Rutini kapsülü ve ışın çizgileri (z15) → başlık ve eylemler (z30).

## Hareket
| Ne | Değer |
|---|---|
| Başlık çubuğu girişi | 8px, 520ms |
| Başlık / eylemler | 14px, 80ms kademeli, 620ms |
| Evcil dostlar girişi | 12px aşağıdan, 760ms |
| Ortam salınımı | dostlar ±3px / 7s, kapsül ±3px / 6.2s (farklı faz); ekran dışında ve gizli sekmede durur |
| İmleç derinliği | dostlar ±7px yatay, ±4px dikey; arka şerit %35'i |
| Kaydırma | arka şerit ≤20px aşağı, ön şerit ≤12px yukarı, alt dalga ±8px |
| Kart eğimi | ≤2°, 4px kalkış; tıklama alanı sabit |
| Düğme | hover 2px kalkış, basınca 1px; imleci izleyen parıltı |
| Filtre | GSAP Flip 340ms; sayı duyurulur, odak korunur |
| Sepete ekle | 600ms yay, `aria-hidden` klon; sayaç anında güncellenir |
| Diyalog | 280ms giriş, 170ms çıkış |

Hareket azaltma tercihinde bütün katmanlar son hâlinde durağandır; hiçbir içerik görünmez kalmaz.

## Duyarlı
- ≥1101px: 44/56 hero, 4 kapsül, 3 sütun kart (4. ürün geniş yatay kart).
- 901–1100px: 2 sütun kart.
- ≤900px: tek sütun hero (metin → dostlar), 2×2 kapsül, gezinme ikinci satırda.
- ≤760px: tek sütun kart, ürün detayı tam yükseklikte alt sayfa + yapışkan fiyat/eylem alanı.
- ≤480px: Pati Rutini kapsülü yüzlerin üzerine binmesin diye gizlenir (bağlantı menüde ve ikinci düğmede).

## Pati Paneli

Mağazayla aynı belirteçleri kullanır (`src/styles.css` içe aktarılır, ek bileşenler `src/panel/panel.css`). Kartlar fildişi yüzey + `--e2`; seçili sekme ve dost çipi mint yüzey. Masaüstünde solda yapışkan sekme sütunu, 900px altında yatay sekme şeridi, 760px altında güvenli alanı gözeten alt sekme çubuğu (uygulama hissi). Onay kutuları 54px satırlar, tüm hedefler ≥44px. Kilo ve hafta grafikleri satır içi SVG; rutin mint-deep, yürüyüş sıcak bej (#E3B787). Yazdırmada yalnızca 85,6×54 mm kimlik kartı basılır. Hareketi azalt tercihinde görünüm geçişleri ve onay animasyonları kapanır.
