import { IMAGES } from './data.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Yerel /images klasöründeki çoklu boyut ve formatlardan (AVIF/WebP + PNG/JPEG yedeği) <picture> üretir.
 * Bilinmeyen görsel adı için marka renklerinde zarif bir yer tutucu döner.
 */
export function pictureHTML(name, { alt = '', sizes = '100vw', cls = '', eager = false, style = '' } = {}) {
  const meta = IMAGES[name];
  if (!meta) {
    return `<span class="img-fallback ${esc(cls)}" role="img" aria-label="${esc(alt || 'Görsel hazırlanıyor')}"><span aria-hidden="true">PatiKozmos</span></span>`;
  }
  const set = (ext) => meta.widths.map((w) => `/images/${name}-${w}.${ext} ${w}w`).join(', ');
  const fallbackW = meta.fallback || meta.widths[0];
  const fbExt = meta.alpha ? 'png' : 'jpg';
  const loading = eager ? 'eager" fetchpriority="high' : 'lazy';
  return (
    `<picture class="${esc(cls)}">` +
    `<source type="image/avif" srcset="${set('avif')}" sizes="${esc(sizes)}">` +
    `<source type="image/webp" srcset="${set('webp')}" sizes="${esc(sizes)}">` +
    // saydam görsellerde tek PNG yedeği (alfa korunur), opaklarda tek JPEG yedeği
    `<img src="/images/${name}-${fallbackW}.${fbExt}" ` +
    `width="${meta.width}" height="${meta.height}" alt="${esc(alt)}" loading="${loading}" decoding="async"` +
    `${style ? ` style="${esc(style)}"` : ''}>` +
    `</picture>`
  );
}

export { esc };
