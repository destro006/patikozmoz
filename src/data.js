// PatiKozmos — katalog ve görsel verisi.
// Fiyatlar önizleme sürümüne ait örnek tutarlardır; stok, kargo ve ödeme entegrasyonu yoktur.

export const IMAGES = {
  'hero-dog': { width: 1600, height: 2565, widths: [640, 880, 1280, 1600] },
  'cat-sun': { width: 1280, height: 853, widths: [640, 880, 1280] },
  'cat-play': { width: 1280, height: 1792, widths: [640, 880, 1280] },
  'dogs-golden-run': { width: 1280, height: 855, widths: [640, 880, 1280] },
  'golden-portrait': { width: 1280, height: 1696, widths: [640, 880, 1280] },
  'product-bowl': { width: 1214, height: 1214, widths: [640, 880, 1214] },
  'product-cat-toy': { width: 1280, height: 1116, widths: [640, 880, 1280] },
  'product-collar': { width: 1600, height: 1003, widths: [640, 880, 1280, 1600] },
  'product-dog-ball': { width: 1600, height: 1202, widths: [640, 880, 1280, 1600] },
  'product-harness': { width: 1600, height: 1032, widths: [640, 880, 1280, 1600] },
  'product-cat-bed': { width: 1600, height: 2133, widths: [640, 880, 1280, 1600] },
};

export const CATEGORIES = ['Tümü', 'Beslenme', 'Oyun', 'Yürüyüş', 'Dinlenme'];

// Günün hangi anına ait olduğu: hikâye bölümleriyle katalog arasında bağ kurar.
export const MOMENTS = {
  Oyun: { time: '10:30', label: 'Merak ve oyun', chapter: 'merak' },
  Yürüyüş: { time: '16:00', label: 'Yürüyüş', chapter: 'yuruyus' },
  Beslenme: { time: '18:30', label: 'Öğün ve bakım', chapter: 'ogun' },
  Dinlenme: { time: '22:00', label: 'Akşam dinginliği', chapter: 'aksam' },
};

export const PRODUCTS = [
  {
    id: 'labyrinth-bowl',
    name: 'Labyrinth Yavaş Beslenme Kabı',
    category: 'Beslenme',
    species: ['kopek', 'kedi'],
    rhythms: ['sakin', 'merakli'],
    priorities: ['beslenme'],
    inStock: true,
    price: 690,
    benefit: 'Hızlı yemeyi yavaşlatarak daha dengeli ve rahat öğünler sağlar.',
    image: 'product-bowl',
    focus: '50% 50%',
    alt: 'Mat koyu gri renkte, iç kısmında yükseltilmiş labirent kanalları bulunan yavaş beslenme kabı',
    details: {
      suitability: 'Küçük ve orta ırk köpekler ile kuru mama tüketen kediler',
      material: 'Pürüzsüz yüzeyli, BPA içermeyen kalın duvarlı gıda uyumlu polimer',
      care: 'Her öğünden sonra ılık su ve yumuşak süngerle elde durulanabilir; üst rafta yıkanabilir.',
      dimensionsNote:
        'Yaklaşık 22 cm çapındaki formu fotoğraf oranlarına dayalıdır; kesin milimetre ve hacim bilgisi satış öncesi üretici etiketinden teyit edilmelidir.',
    },
  },
  {
    id: 'orbit-track-toy',
    name: 'Orbit Top Yakalama Kedi Oyuncağı',
    category: 'Oyun',
    species: ['kedi'],
    rhythms: ['merakli', 'sakin'],
    priorities: ['oyun'],
    inStock: true,
    price: 540,
    benefit: 'Avlanma içgüdüsünü ve odaklanmayı ev içinde güvenli biçimde harekete geçirir.',
    image: 'product-cat-toy',
    focus: '40% 70%',
    alt: 'Yeşil dairesel top yakalama oyuncağının yanında oyuncağı izleyen sarman kedi',
    details: {
      suitability: 'Her yaştan ev içi kedi',
      material: 'Kolay silinen dairesel plastik kanal ve değiştirilebilir oluklu karton tırmalama çekirdeği',
      care: 'Kanal içi kuru bezle temizlenir; karton tırmalama pedi yıprandığında yenisiyle değiştirilebilir.',
      dimensionsNote:
        'Orta boy masa veya zemin kullanımına uygundur; kesin çap ölçüsü paket etiketi henüz eklenmediği için önizleme aşamasındadır.',
    },
  },
  {
    id: 'agathe-leather-collar',
    name: 'El İşçiliği Deri Köpek Tasması',
    category: 'Yürüyüş',
    species: ['kopek'],
    rhythms: ['sakin', 'acik-hava'],
    priorities: ['yuruyus'],
    inStock: true,
    price: 1180,
    benefit: 'Yumuşatılmış iç astarı ve sağlam pirinç tokasıyla boyunda tahriş riskini azaltır.',
    image: 'product-collar',
    focus: '50% 55%',
    alt: 'Pirinç toka, D-halkası ve yeşil el dikişi detaylarıyla siyah deri köpek boyun tasması',
    details: {
      suitability: 'Orta ve büyük ırk köpekler (ayarlanabilir delikli kemer yapısı)',
      material: 'Bitkisel tabaklanmış siyah deri dış yüzey, yeşil mumlu ip dikiş ve döküm pirinç toka',
      care: 'Islak yürüyüş sonrası oda sıcaklığında kurutun; yılda birkaç kez doğal deri bakım balsamı uygulayın.',
      dimensionsNote:
        'Beş kademeli delik aralığına sahiptir; boyun çevresi cm tablosu stok güncellemesinde eklenecektir.',
    },
  },
  {
    id: 'shore-fetch-ball',
    name: 'Aktif Delikli Köpek Oyun Topu',
    category: 'Oyun',
    species: ['kopek'],
    rhythms: ['merakli', 'acik-hava'],
    priorities: ['oyun', 'yuruyus'],
    inStock: true,
    price: 380,
    benefit: 'Hafif delikli yapısı sayesinde at-getir oyunlarında nefes almayı zorlaştırmadan kavranır.',
    image: 'product-dog-ball',
    focus: '45% 60%',
    alt: 'Yumuşak halı üzerinde mavi ve açık yeşil renkli delikli oyun topu, arka planda oyun bekleyen küçük ırk köpek',
    details: {
      suitability: 'Küçük ve orta ırk köpekler',
      material: 'Esnek, pürüzsüz kenarlı hafif polimer top gövdesi',
      care: 'Dış mekân oyunu sonrası su altında çalkalayıp kurulayabilirsiniz.',
      dimensionsNote:
        'Küçük-orta çeneler için kompakt top formundadır; kesin gramaj ve çap değeri üretici kartı beklenmektedir.',
    },
  },
  {
    id: 'bolster-calm-bed',
    name: 'Yumuşak Kenarlı Kedi Dinlenme Yatağı',
    category: 'Dinlenme',
    species: ['kedi'],
    rhythms: ['sakin'],
    priorities: ['dinlenme'],
    inStock: true,
    price: 1290,
    benefit: 'Yükseltilmiş kenarları baş ve sırt desteği sunarak derin uyku konforunu artırır.',
    image: 'product-cat-bed',
    focus: '50% 4%',
    alt: 'Yumuşak gri pelüş kenarlı yatağın içinde patisini uzatarak uyuyan üç renkli kedi',
    details: {
      suitability: 'Kediler ve kıvrılarak uyumayı seven çok küçük köpekler',
      material: 'Kısa tüylü yumuşak pelüş dokuma ve formunu koruyan yan dolgu desteği',
      care: 'Yüzey tüyleri düzenli silinir; soğuk suda hassas programda yıkanıp sererek kurutulabilir.',
      dimensionsNote:
        'Tek kedinin kıvrılıp uzanabileceği rahat iç alan sunar; kesin dış en/boy ölçüsü katalog onayında eklenecektir.',
    },
  },
  {
    id: 'golden-trail-set',
    name: 'Konforlu Göğüs Tasması ve Yürüyüş Seti',
    category: 'Yürüyüş',
    species: ['kopek'],
    rhythms: ['acik-hava', 'merakli'],
    priorities: ['yuruyus', 'dinlenme'],
    inStock: true,
    price: 1450,
    benefit: 'Çekme basıncını boyun yerine göğse yayarak uzun park yürüyüşlerini daha konforlu kılar.',
    image: 'product-harness',
    focus: '55% 50%',
    alt: 'Doğa yürüyüşünde kırmızı-siyah dolgulu göğüs tasması takılı beagle cinsi köpek',
    secondaryImage: 'dogs-golden-run',
    secondaryAlt: 'Gün batımında toprak patikada birlikte yürüyüp koşan iki köpek',
    details: {
      suitability: 'Küçük, orta ve hareketli yürüyüş köpekleri',
      material: 'Nefes alabilen yumuşak pedli göğüs paneli, dokuma şerit ve metal bağlantı halkası',
      care: 'Çamurlu yürüyüşlerden sonra elde ılık sabunlu suyla temizlenip gölgede kurutulmalıdır.',
      dimensionsNote:
        'Göğüs ve omuz şeritleri kademesiz ayarlanabilir; ırka göre S/M/L beden tablosu mağaza açılışında netleşecektir.',
    },
  },
];

export const LABELS = {
  species: { kopek: 'Köpek', kedi: 'Kedi' },
  rhythm: { merakli: 'meraklı ve oyuncu', sakin: 'sakin ev içi', 'acik-hava': 'açık hava tutkunu' },
  focus: { beslenme: 'dengeli beslenme', oyun: 'birlikte oyun', yuruyus: 'yürüyüş ve keşif', dinlenme: 'huzurlu dinlenme' },
};
