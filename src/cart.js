// Yerel önizleme sepeti: yalnızca tarayıcının localStorage'ında tutulur, sunucuya gönderilmez.
const KEY = 'patikozmos-cart-v2';

export function createCart(products) {
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  let lines = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    for (const [id, q] of Object.entries(saved)) if (byId[id] && Number.isInteger(q) && q > 0) lines[id] = Math.min(q, 9);
  } catch {
    lines = {};
  }
  const subs = new Set();
  const emit = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* gizli sekme vb. — sepet yine bellek içinde çalışır */
    }
    subs.forEach((fn) => fn());
  };

  return {
    add(id, qty = 1) {
      lines[id] = Math.min(9, (lines[id] || 0) + qty);
      emit();
    },
    change(id, delta) {
      const next = (lines[id] || 0) + delta;
      if (next <= 0) delete lines[id];
      else lines[id] = Math.min(9, next);
      emit();
    },
    remove(id) {
      delete lines[id];
      emit();
    },
    items: () => Object.entries(lines).map(([id, qty]) => ({ product: byId[id], qty })),
    count: () => Object.values(lines).reduce((a, b) => a + b, 0),
    subtotal: () => Object.entries(lines).reduce((s, [id, q]) => s + byId[id].price * q, 0),
    subscribe: (fn) => subs.add(fn),
  };
}
