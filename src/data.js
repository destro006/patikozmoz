// PatiKozmos — katalog ve görsel verisi (tek doğruluk kaynağı).
// Fiyatlar önizleme sürümüne ait örnek tutarlardır; stok, kargo ve ödeme entegrasyonu yoktur.
// Malzeme, ölçü ve bakım bilgileri üretici verisi gelene kadar bilinçli olarak boş bırakılmıştır:
// fotoğraflardan teknik özellik çıkarılmaz.

// scripts/build-images.py çıktısıyla eşleşir (kırpılmış saydam kenarlar dahil)
export const IMAGES = {
  'hero-pets-together': { width: 1519, height: 969, widths: [640, 960, 1280, 1519], fallback: 1280, alpha: true },
  'ribbon-mint-back': { width: 2100, height: 678, widths: [900, 1400, 2100], fallback: 1400, alpha: true },
  'ribbon-ivory-front': { width: 2172, height: 376, widths: [900, 1400, 2172], fallback: 1400, alpha: true },
  'ribbon-footer': { width: 2172, height: 241, widths: [900, 1400, 2172], fallback: 1400, alpha: true },
  'product-bowl': { width: 1219, height: 744, widths: [240, 480, 900], fallback: 480, alpha: true },
  'product-feather-wand': { width: 1499, height: 923, widths: [240, 480, 900], fallback: 480, alpha: true },
  'product-collar': { width: 1286, height: 830, widths: [240, 480, 900], fallback: 480, alpha: true },
  'product-bed': { width: 1480, height: 840, widths: [240, 480, 900], fallback: 480, alpha: true },
  'scene-bowl': { width: 1448, height: 1086, widths: [480, 800, 1200, 1448], fallback: 1200, alpha: false },
  'scene-feather-wand': { width: 1448, height: 1086, widths: [480, 800, 1200, 1448], fallback: 1200, alpha: false },
  'scene-bed': { width: 1448, height: 1086, widths: [480, 800, 1200, 1448], fallback: 1200, alpha: false },
};

export const CATEGORIES = ['Beslenme', 'Oyun', 'Yürüyüş', 'Dinlenme'];

const PENDING = 'Üretici verisiyle teyit edildikten sonra eklenecek.';

export const PRODUCTS = [
  {
    id: 'seramik-mama-kabi',
    keywords: 'mama kabı kap yemek öğün seramik',
    name: 'Seramik Mama Kabı',
    category: 'Beslenme',
    species: ['kopek', 'kedi'],
    rhythms: ['merakli', 'sakin', 'acik-hava'],
    priorities: ['beslenme'],
    inStock: true,
    price: 690,
    tagline: 'Şık ve sade günlük öğünler.',
    benefit: 'Pati motifli mint gövdesiyle her öğüne eşlik eden sade bir mama kabı.',
    image: 'product-bowl',
    scene: 'scene-bowl',
    alt: 'Önünde beyaz pati motifi bulunan, içi kuru mamayla dolu mint renkli mama kabı',
    sceneAlt: 'Ahşap yüzeyde, yeşil bitki ve örgü battaniye önünde duran mint seramik mama kabı',
    details: { suitability: 'Kedi ve köpekler', material: PENDING, care: PENDING, size: PENDING },
  },
  {
    id: 'tuylu-kedi-oyuncagi',
    keywords: 'oyuncak olta tüy çubuk oyun',
    name: 'Tüylü Kedi Oyuncağı',
    category: 'Oyun',
    species: ['kedi'],
    rhythms: ['merakli', 'sakin'],
    priorities: ['oyun'],
    inStock: true,
    price: 540,
    tagline: 'Doğal av içgüdüsünü destekler.',
    benefit: 'Pembe ve mint tüyleriyle birlikte oynanan kısa ve keyifli av oyunları için.',
    image: 'product-feather-wand',
    scene: 'scene-feather-wand',
    alt: 'Ahşap çubuğun ucunda küçük zil ve pembe-mint tüyler bulunan kedi oltası oyuncağı',
    sceneAlt: 'Krem pelüş battaniyenin yanında ahşap yüzeyde duran pembe ve mint tüylü kedi oyuncağı',
    details: { suitability: 'Kediler', material: PENDING, care: PENDING, size: PENDING },
  },
  {
    id: 'konforlu-evcil-hayvan-yatagi',
    keywords: 'yatak minder uyku dinlenme',
    name: 'Konforlu Evcil Hayvan Yatağı',
    category: 'Dinlenme',
    species: ['kopek', 'kedi'],
    rhythms: ['sakin', 'merakli', 'acik-hava'],
    priorities: ['dinlenme'],
    inStock: true,
    price: 1290,
    tagline: 'Rahat, sıcak ve huzurlu.',
    benefit: 'Krem pelüş iç yüzeyi ve yükseltilmiş kenarlarıyla ona ait sıcak bir dinlenme köşesi.',
    image: 'product-bed',
    scene: 'scene-bed',
    alt: 'Krem pelüş iç yüzeyli, fitilli mint kenarlı ve pati etiketli yuvarlak evcil hayvan yatağı',
    sceneAlt: 'Krem tüylü halı üzerinde, arkada bitki ve ahşap mobilya bulunan mint yuvarlak evcil hayvan yatağı',
    details: { suitability: 'Kedi ve köpekler', material: PENDING, care: PENDING, size: PENDING },
  },
  {
    id: 'mint-yuruyus-tasmasi',
    keywords: 'tasma künye yürüyüş boyun',
    name: 'Mint Yürüyüş Tasması',
    category: 'Yürüyüş',
    species: ['kopek'],
    rhythms: ['acik-hava', 'merakli'],
    priorities: ['yuruyus'],
    inStock: true,
    price: 1180,
    tagline: 'Günlük yürüyüşlere sade bir eşlik.',
    benefit: 'Altın tonlu tokası ve pati künyesiyle günlük yürüyüşler için mint dokuma tasma.',
    image: 'product-collar',
    scene: null,
    alt: 'Altın tonlu toka ve pati desenli yuvarlak künyesi olan mint dokuma tasma',
    sceneAlt: '',
    details: { suitability: 'Köpekler', material: PENDING, care: PENDING, size: PENDING },
  },
];

export const LABELS = {
  species: { kopek: 'Köpek', kedi: 'Kedi' },
  rhythm: { merakli: 'meraklı ve oyuncu', sakin: 'sakin ev içi', 'acik-hava': 'açık hava tutkunu' },
  focus: { beslenme: 'beslenme', oyun: 'birlikte oyun', yuruyus: 'yürüyüş ve keşif', dinlenme: 'huzurlu dinlenme' },
};
