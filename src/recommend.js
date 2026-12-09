import { LABELS } from './data.js';

/**
 * Seçilen tür + ritim + önceliğe göre katalogdan öneri üretir.
 * - Tür zorunludur (kedi için köpek tasması önerilmez).
 * - Öncelik eşleşmesi ürünü "uygun" yapar; birincil öncelik ise daha yüksek puan alır.
 * - Ritim eşleşmesi sıralamayı belirler.
 * Doğrudan eşleşme yoksa aynı türün ritmine uyan ürünleri "yakın seçenek" olarak döner.
 */
export function recommend({ species, rhythm, focus }, products, limit = 3) {
  const pool = products.filter((p) => p.inStock && p.species.includes(species));

  const reasonsFor = (p, isMatch) => {
    const r = [];
    const sp = LABELS.species[species].toLowerCase();
    r.push(p.species.length > 1 ? `Hem kedi hem köpek için uygun; ${sp} dostunuza da uyar.` : `Özellikle ${sp}ler için tasarlandı.`);
    if (isMatch) {
      r.push(
        p.priorities[0] === focus
          ? `Ana amacı ${LABELS.focus[focus]}: ${p.benefit.charAt(0).toLowerCase()}${p.benefit.slice(1)}`
          : `${LABELS.focus[focus][0].toUpperCase()}${LABELS.focus[focus].slice(1)} önceliğini de destekler.`
      );
    } else {
      r.push(p.benefit);
    }
    if (p.rhythms.includes(rhythm)) r.push(`${LABELS.rhythm[rhythm][0].toUpperCase()}${LABELS.rhythm[rhythm].slice(1)} bir günlük tempoya uyuyor.`);
    return r;
  };

  const matches = pool
    .filter((p) => p.priorities.includes(focus))
    .map((p) => ({
      product: p,
      score: (p.priorities[0] === focus ? 3 : 1) + (p.rhythms.includes(rhythm) ? 2 : 0) + (p.species.length === 1 ? 0.5 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
    .slice(0, limit)
    .map(({ product }) => ({ product, reasons: reasonsFor(product, true) }));

  const alternatives = matches.length
    ? []
    : pool
        .filter((p) => p.rhythms.includes(rhythm))
        .slice(0, 2)
        .map((product) => ({ product, reasons: reasonsFor(product, false) }));

  return { matches, alternatives };
}
