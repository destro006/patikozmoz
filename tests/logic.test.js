import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, CATEGORIES, IMAGES } from '../src/data.js';
import { recommend } from '../src/recommend.js';
import { createCart } from '../src/cart.js';

// localStorage taklidi (Node ortamı)
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

test('katalog: dört ürün, her kategori için bir ürün, geçerli görseller', () => {
  assert.equal(PRODUCTS.length, 4);
  assert.deepEqual([...new Set(PRODUCTS.map((p) => p.category))].sort(), [...CATEGORIES].sort());
  for (const p of PRODUCTS) {
    assert.ok(IMAGES[p.image], `${p.id} packshot`);
    if (p.scene) assert.ok(IMAGES[p.scene], `${p.id} sahne`);
    assert.ok(Number.isFinite(p.price) && p.price > 0);
  }
  assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, 4, 'kimlikler benzersiz');
});

test('öneri: yalnızca tür ve öncelikle uyumlu ürünler', () => {
  for (const species of ['kopek', 'kedi'])
    for (const rhythm of ['merakli', 'sakin', 'acik-hava'])
      for (const focus of ['beslenme', 'oyun', 'yuruyus', 'dinlenme']) {
        const { matches } = recommend({ species, rhythm, focus }, PRODUCTS);
        for (const { product } of matches) {
          assert.ok(product.species.includes(species));
          assert.ok(product.priorities.includes(focus));
        }
      }
});

test('öneri: kediye tasma önerilmez; boşta yakın seçenekler aynı türden', () => {
  const { matches, alternatives } = recommend({ species: 'kedi', rhythm: 'merakli', focus: 'yuruyus' }, PRODUCTS);
  assert.equal(matches.length, 0);
  assert.ok(alternatives.length > 0 && alternatives.length <= 2);
  for (const { product } of alternatives) assert.ok(product.species.includes('kedi'));
});

test('öneri: kedi + oyun → Tüylü Kedi Oyuncağı', () => {
  const { matches } = recommend({ species: 'kedi', rhythm: 'sakin', focus: 'oyun' }, PRODUCTS);
  assert.deepEqual(matches.map((m) => m.product.id), ['tuylu-kedi-oyuncagi']);
});

test('sepet: ekleme, adet, sınır, kaldırma ve toplam', () => {
  store.clear();
  const cart = createCart(PRODUCTS);
  cart.add('seramik-mama-kabi', 2);
  cart.add('tuylu-kedi-oyuncagi');
  assert.equal(cart.count(), 3);
  assert.equal(cart.subtotal(), 2 * 690 + 540);
  cart.change('tuylu-kedi-oyuncagi', -1);
  assert.equal(cart.count(), 2);
  cart.add('seramik-mama-kabi', 20);
  assert.equal(cart.count(), 9, 'ürün başına en çok 9');
  cart.remove('seramik-mama-kabi');
  assert.equal(cart.count(), 0);
  assert.equal(cart.subtotal(), 0);
});

test('sepet: kayıtlı veri geri yüklenir, bozuk/bilinmeyen kayıt yok sayılır', () => {
  store.clear();
  store.set('patikozmos-cart-v2', JSON.stringify({ 'mint-yuruyus-tasmasi': 2, 'eski-urun': 3, 'konforlu-evcil-hayvan-yatagi': -1 }));
  const cart = createCart(PRODUCTS);
  assert.equal(cart.count(), 2);
  assert.equal(cart.subtotal(), 2 * 1180);
  store.set('patikozmos-cart-v2', '{bozuk');
  assert.equal(createCart(PRODUCTS).count(), 0);
});
