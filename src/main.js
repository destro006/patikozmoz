import '@fontsource-variable/plus-jakarta-sans/wght.css';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import './styles.css';

import { PRODUCTS, CATEGORIES, MOMENTS, LABELS } from './data.js';
import { pictureHTML, esc } from './picture.js';
import { recommend } from './recommend.js';
import { createCart } from './cart.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

export const formatPrice = (n) => `₺ ${(Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0).toLocaleString('tr-TR')}`;
const speciesText = (p) => p.species.map((s) => LABELS.species[s]).join(' · ');

/* ---------------- Toast ---------------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2800);
}

/* ---------------- Cart ---------------- */
const cart = createCart(PRODUCTS);
const bagCount = $('#bag-count');
const drawer = $('#cart-drawer');

function addToCart(id, qty = 1) {
  const p = byId[id];
  if (!p) return;
  cart.add(id, qty);
  bagCount.classList.remove('bump');
  void bagCount.offsetWidth; // animasyonu yeniden başlat
  bagCount.classList.add('bump');
  toast(`${p.name} sepete eklendi · ${cart.count()} ürün`);
}

// "Sepete ekle" düğmesinde kısa, görünür onay
function confirmButton(btn) {
  if (!btn || btn.dataset.busy) return;
  btn.dataset.busy = '1';
  const html = btn.innerHTML;
  btn.classList.add('is-added');
  btn.innerHTML = btn.classList.contains('pick-add') ? '✓' : 'Eklendi <span aria-hidden="true">✓</span>';
  setTimeout(() => {
    btn.innerHTML = html;
    btn.classList.remove('is-added');
    delete btn.dataset.busy;
  }, 1400);
}

function renderCart() {
  const items = cart.items();
  const count = cart.count();
  bagCount.textContent = count;
  bagCount.setAttribute('aria-label', `Sepette ${count} ürün`);
  $('#cart-sub').textContent = `${count} ürün · önizleme`;
  $('#cart-subtotal').textContent = formatPrice(cart.subtotal());
  $('#cart-foot').hidden = items.length === 0;
  $('#cart-msg').textContent = '';

  const body = $('#cart-body');
  if (!items.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 120 80" aria-hidden="true"><ellipse cx="60" cy="40" rx="54" ry="22" transform="rotate(-10 60 40)"/><circle cx="60" cy="40" r="9"/></svg>
        <p class="cart-empty-title">Sepetiniz şimdilik boş.</p>
        <p>Günün bir anından başlayın; beğendiğiniz ürünler burada toplanır.</p>
        <a class="btn btn--dark" href="#urunler" data-close>Seçkiye göz at</a>
      </div>`;
    return;
  }
  body.innerHTML = `<ul class="cart-list">${items
    .map(
      ({ product: p, qty }) => `
      <li class="cart-item">
        <div class="cart-thumb">${pictureHTML(p.image, { alt: '', sizes: '72px', style: `object-position:${p.focus}` })}</div>
        <div class="cart-info">
          <p class="cart-name">${esc(p.name)}</p>
          <p class="cart-unit">${formatPrice(p.price)} · adet</p>
          <div class="qty" role="group" aria-label="${esc(p.name)} adedi">
            <button type="button" data-qty="-1" data-id="${p.id}" aria-label="Bir azalt">−</button>
            <output aria-live="polite">${qty}</output>
            <button type="button" data-qty="1" data-id="${p.id}" aria-label="Bir artır">+</button>
          </div>
        </div>
        <div class="cart-right">
          <strong>${formatPrice(p.price * qty)}</strong>
          <button type="button" class="link-btn" data-remove="${p.id}">Kaldır<span class="sr-only">: ${esc(p.name)}</span></button>
        </div>
      </li>`
    )
    .join('')}</ul>`;
}

cart.subscribe(renderCart);
renderCart();

$('#bag-trigger').addEventListener('click', () => openDialog(drawer));

drawer.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  if (e.target === drawer) return closeDialog(drawer); // arka plana tıklama
  if (!t) return;
  if (t.matches('[data-close]')) return closeDialog(drawer);
  if (t.dataset.qty) {
    const id = t.dataset.id;
    cart.change(id, Number(t.dataset.qty));
    // odak kaybolmasın
    requestAnimationFrame(() => $(`[data-id="${id}"][data-qty="${t.dataset.qty}"]`, drawer)?.focus() ?? $('[data-close]', drawer).focus());
  }
  if (t.dataset.remove) {
    const name = byId[t.dataset.remove]?.name;
    cart.remove(t.dataset.remove);
    toast(`${name} sepetten çıkarıldı`);
    requestAnimationFrame(() => ($('[data-remove]', drawer) || $('[data-close]', drawer)).focus());
  }
});

$('#cart-summary-btn').addEventListener('click', async () => {
  const lines = cart.items().map(({ product: p, qty }) => `${qty} × ${p.name} — ${formatPrice(p.price * qty)}`);
  const text = `PatiKozmos önizleme sepeti\n${lines.join('\n')}\nAra toplam: ${formatPrice(cart.subtotal())}\n(Örnek fiyatlar; sipariş oluşturulmadı.)`;
  const msg = $('#cart-msg');
  try {
    await navigator.clipboard.writeText(text);
    msg.textContent = 'Özet panoya kopyalandı. Sipariş gönderilmedi; bu yalnızca bir önizleme.';
  } catch {
    msg.textContent = 'Panoya erişilemedi. Özet yalnızca bu tarayıcıda tutuluyor; sipariş gönderilmedi.';
  }
});

/* ---------------- Dialog helpers ---------------- */
let lastFocus = null;
function openDialog(d) {
  lastFocus = document.activeElement;
  d.showModal();
  document.documentElement.classList.add('has-modal');
}
function closeDialog(d) {
  if (!d.open) return;
  d.classList.add('is-closing');
  const done = () => {
    d.classList.remove('is-closing');
    d.close();
  };
  reduceMotion.matches ? done() : setTimeout(done, 180);
}
$$('dialog').forEach((d) =>
  d.addEventListener('close', () => {
    document.documentElement.classList.remove('has-modal');
    lastFocus?.focus?.();
  })
);
// Bağlantı ile kapanan diyalog, hedefe kaydırmayı engellemesin
document.addEventListener('click', (e) => {
  const a = e.target.closest('dialog a[href^="#"]');
  if (a) closeDialog(a.closest('dialog'));
});

/* ---------------- Product dialog ---------------- */
const pd = $('#product-dialog');
function openProduct(id) {
  const p = byId[id];
  if (!p) return;
  const m = MOMENTS[p.category];
  const d = p.details;
  $('#pd-content').innerHTML = `
    <button class="icon-btn pd-close" type="button" data-close aria-label="Ürün detayını kapat">×</button>
    <div class="pd-media">
      ${pictureHTML(p.image, { alt: p.alt, sizes: '(min-width: 900px) 560px, 100vw', style: `object-position:${p.focus}` })}
      ${p.secondaryImage ? `<div class="pd-secondary">${pictureHTML(p.secondaryImage, { alt: p.secondaryAlt, sizes: '160px' })}</div>` : ''}
    </div>
    <div class="pd-body">
      <p class="pd-moment"><time>${m.time}</time> ${esc(m.label === p.category ? m.label : `${m.label} · ${p.category}`)}</p>
      <h2 id="pd-title">${esc(p.name)}</h2>
      <p class="pd-benefit">${esc(p.benefit)}</p>
      <dl class="pd-specs">
        <div><dt>Kimler için</dt><dd>${esc(speciesText(p))} — ${esc(d.suitability)}</dd></div>
        <div><dt>Malzeme</dt><dd>${esc(d.material)}</dd></div>
        <div><dt>Bakım</dt><dd>${esc(d.care)}</dd></div>
        <div><dt>Ölçü notu</dt><dd>${esc(d.dimensionsNote)}</dd></div>
      </dl>
      <div class="pd-buy">
        <div>
          <p class="pd-price">${formatPrice(p.price)}</p>
          <p class="pd-price-note">Örnek önizleme fiyatı</p>
        </div>
        <div class="qty qty--lg" role="group" aria-label="Adet">
          <button type="button" data-pdqty="-1" aria-label="Bir azalt">−</button>
          <output id="pd-qty">1</output>
          <button type="button" data-pdqty="1" aria-label="Bir artır">+</button>
        </div>
        <button class="btn btn--lime" type="button" data-pd-add="${p.id}">Sepete ekle <span aria-hidden="true">+</span></button>
      </div>
      <a class="text-link" href="#${m.chapter}" data-close>Bu anın hikâyesine dön <span aria-hidden="true">↑</span></a>
    </div>`;
  openDialog(pd);
  $('.pd-close', pd).focus();
}
pd.addEventListener('click', (e) => {
  if (e.target === pd) return closeDialog(pd);
  const t = e.target.closest('button, a');
  if (!t) return;
  if (t.matches('button[data-close]')) return closeDialog(pd);
  const out = $('#pd-qty', pd);
  if (t.dataset.pdqty) out.textContent = Math.min(9, Math.max(1, Number(out.textContent) + Number(t.dataset.pdqty)));
  if (t.dataset.pdAdd) {
    addToCart(t.dataset.pdAdd, Number(out.textContent));
    closeDialog(pd);
  }
});

/* ---------------- Global product actions ---------------- */
document.addEventListener('click', (e) => {
  const view = e.target.closest('[data-view]');
  if (view) return openProduct(view.dataset.view);
  const add = e.target.closest('[data-add]');
  if (add) {
    addToCart(add.dataset.add);
    confirmButton(add);
  }
});

/* ---------------- Catalog ---------------- */
const grid = $('#product-grid');
const filtersEl = $('#filters');
let activeCat = 'Tümü';

function productCard(p) {
  const m = MOMENTS[p.category];
  return `
  <li class="card">
    <button class="card-media" type="button" data-view="${p.id}" aria-label="${esc(p.name)} ürününü incele">
      ${pictureHTML(p.image, { alt: p.alt, sizes: '(min-width: 1100px) 31vw, (min-width: 700px) 46vw, 92vw', style: `object-position:${p.focus}` })}
      <span class="card-moment"><time>${m.time}</time> ${esc(m.label)}</span>
      <span class="card-peek" aria-hidden="true">Detaylar</span>
    </button>
    <div class="card-body">
      <div class="card-title-row">
        <h3 class="card-title">${esc(p.name)}</h3>
        <p class="card-price"><span class="sr-only">Örnek fiyat: </span>${formatPrice(p.price)}</p>
      </div>
      <p class="card-species">${esc(p.category)} · ${esc(speciesText(p))}</p>
      <p class="card-benefit">${esc(p.benefit)}</p>
      <div class="card-actions">
        <button class="btn btn--outline btn--sm" type="button" data-view="${p.id}">İncele<span class="sr-only">: ${esc(p.name)}</span></button>
        <button class="btn btn--dark btn--sm" type="button" data-add="${p.id}">Sepete ekle<span class="sr-only">: ${esc(p.name)}</span> <span aria-hidden="true">+</span></button>
      </div>
    </div>
  </li>`;
}

function renderFilters() {
  filtersEl.innerHTML = CATEGORIES.map((c) => {
    const n = c === 'Tümü' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c).length;
    const t = MOMENTS[c]?.time;
    return `<button type="button" class="pill" aria-pressed="${c === activeCat}" data-cat="${c}">${t ? `<time aria-hidden="true">${t}</time>` : ''}${c}<span class="pill-n" aria-hidden="true">${n}</span></button>`;
  }).join('');
}

function renderCatalog() {
  const list = activeCat === 'Tümü' ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeCat);
  grid.innerHTML = list.map(productCard).join('');
  $('#filter-result-count').textContent =
    activeCat === 'Tümü' ? `${list.length} ürün gösteriliyor` : `${activeCat}: ${list.length} ürün gösteriliyor`;
}

filtersEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b || b.dataset.cat === activeCat) return;
  activeCat = b.dataset.cat;
  $$('.pill', filtersEl).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === activeCat)));
  grid.classList.add('is-swapping');
  const swap = () => {
    renderCatalog();
    grid.classList.remove('is-swapping');
  };
  reduceMotion.matches ? swap() : setTimeout(swap, 140);
});
renderFilters();
renderCatalog();

/* ---------------- Moment picks inside story ---------------- */
$$('.moment-picks').forEach((el) => {
  const ids = el.dataset.picks.split(',');
  el.innerHTML = `
    <p class="picks-label">Bu anın seçkisi</p>
    <ul>${ids
      .map((id) => byId[id])
      .filter(Boolean)
      .map(
        (p) => `
      <li class="pick">
        <button class="pick-main" type="button" data-view="${p.id}">
          <span class="pick-thumb">${pictureHTML(p.image, { alt: '', sizes: '64px', style: `object-position:${p.focus}` })}</span>
          <span class="pick-text"><span class="pick-name">${esc(p.name)}</span><span class="pick-price">${formatPrice(p.price)} · İncele</span></span>
        </button>
        <button class="pick-add" type="button" data-add="${p.id}" aria-label="${esc(p.name)} sepete ekle">+</button>
      </li>`
      )
      .join('')}</ul>`;
});

/* ---------------- Routine selector ---------------- */
const form = $('#routine-form');
function renderRoutine() {
  const fd = new FormData(form);
  const sel = { species: fd.get('species'), rhythm: fd.get('rhythm'), focus: fd.get('focus') };
  const { matches, alternatives } = recommend(sel, PRODUCTS);
  const summary = $('#routine-summary');
  const list = $('#rec-list');
  const who = `${LABELS.rhythm[sel.rhythm]} bir ${LABELS.species[sel.species].toLowerCase()}`;

  const item = (r, i) => `
    <li class="rec" style="--i:${i}">
      <div class="rec-thumb">${pictureHTML(r.product.image, { alt: '', sizes: '96px', style: `object-position:${r.product.focus}` })}</div>
      <div class="rec-body">
        <p class="rec-cat">${esc(r.product.category)} · ${formatPrice(r.product.price)}</p>
        <h3 class="rec-name">${esc(r.product.name)}</h3>
        <ul class="rec-reasons">${r.reasons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="rec-actions">
          <button class="btn btn--outline btn--sm" type="button" data-view="${r.product.id}">İncele<span class="sr-only">: ${esc(r.product.name)}</span></button>
          <button class="btn btn--dark btn--sm" type="button" data-add="${r.product.id}">Sepete ekle<span class="sr-only">: ${esc(r.product.name)}</span></button>
        </div>
      </div>
    </li>`;

  if (matches.length) {
    summary.innerHTML = `<em>${esc(who)}</em> için <strong>${esc(LABELS.focus[sel.focus])}</strong> önceliğine ${matches.length} uygun öneri:`;
    list.innerHTML = matches.map(item).join('');
  } else {
    summary.innerHTML = `<span class="rec-empty-title">Bu kombinasyon için katalogda doğrudan eşleşme yok.</span>
      Seçkimizde ${esc(LABELS.species[sel.species].toLowerCase())}ler için <strong>${esc(LABELS.focus[sel.focus])}</strong> odaklı bir ürün henüz bulunmuyor. ${
        alternatives.length ? 'Ritmine uyan yakın seçenekler:' : 'Farklı bir öncelik seçmeyi deneyin.'
      }`;
    list.innerHTML = alternatives.map(item).join('');
  }
}
form.addEventListener('change', renderRoutine);
renderRoutine();

/* ---------------- Newsletter (yalnızca yerel önizleme) ---------------- */
const newsForm = $('#news-form');
const emailIn = $('#news-email');
const newsMsg = $('#news-msg');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
newsForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = emailIn.value.trim();
  newsMsg.className = 'form-msg';
  if (!v) {
    newsMsg.textContent = 'Lütfen bir e-posta adresi yazın.';
  } else if (!EMAIL_RE.test(v)) {
    newsMsg.textContent = 'Bu adres eksik görünüyor. Örnek: isim@alanadi.com';
  } else {
    emailIn.setAttribute('aria-invalid', 'false');
    newsMsg.classList.add('is-ok');
    newsMsg.textContent = `Adres biçimi geçerli: ${v}. Önizleme sürümü olduğu için hiçbir yere gönderilmedi ve kaydedilmedi.`;
    newsForm.reset();
    return;
  }
  emailIn.setAttribute('aria-invalid', 'true');
  newsMsg.classList.add('is-error');
  emailIn.focus();
});
emailIn.addEventListener('input', () => {
  if (emailIn.getAttribute('aria-invalid') === 'true' && EMAIL_RE.test(emailIn.value.trim())) {
    emailIn.setAttribute('aria-invalid', 'false');
    newsMsg.textContent = '';
  }
});

/* ---------------- Header: tema + mobil menü ---------------- */
const header = $('#site-header');
const menuBtn = $('#menu-trigger');
const nav = $('#site-nav');
function setMenu(open) {
  menuBtn.setAttribute('aria-expanded', String(open));
  $('.sr-only', menuBtn).textContent = open ? 'Menüyü kapat' : 'Menüyü aç';
  header.classList.toggle('menu-open', open);
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('menu-open')) {
    setMenu(false);
    menuBtn.focus();
  }
});

// Koyu bölümler (hero, gece bölümü, bülten) üzerindeyken başlık koyu temada kalır.
const darkZones = $$('.hero, .night');
function updateHeader() {
  const y = header.offsetHeight / 2;
  const onDark = darkZones.some((z) => {
    const r = z.getBoundingClientRect();
    return r.top <= y && r.bottom >= y;
  });
  header.dataset.theme = onDark ? 'dark' : 'light';
  header.classList.toggle('is-scrolled', window.scrollY > 8);
}

/* ---------------- Günün yörüngesi: ufuk durakları, ton, pusula, derinlik ---------------- */
const horizonLine = $('#horizon-line');
const horizonStops = $$('#horizon-stops li');
function placeHorizon() {
  if (!horizonLine) return;
  const len = horizonLine.getTotalLength();
  horizonStops.forEach((li) => {
    const pt = horizonLine.getPointAtLength(len * Number(li.dataset.at));
    li.style.left = `${(pt.x / 1440) * 100}%`;
    li.style.top = `${(pt.y / 160) * 100}%`;
  });
}
placeHorizon();

const story = $('#hikaye');
const chapters = $$('[data-chapter]');
const compass = $('#compass');
const compassArc = $('#compass-arc');
const compassDot = $('#compass-dot');
const compassLen = compassArc.getTotalLength();
// Sayfadaki her durağın saati ve adı; pusula bunlar arasında ilerler.
const STOPS = [
  { el: $('#top'), time: '06:40', label: 'Şafak' },
  { el: $('#sabah'), time: '07:00', label: 'Sabah' },
  { el: $('#merak'), time: '10:30', label: 'Oyun' },
  { el: $('#yuruyus'), time: '16:00', label: 'Yürüyüş' },
  { el: $('#ogun'), time: '18:30', label: 'Öğün' },
  { el: $('#urunler'), time: '19:00', label: 'Seçki' },
  { el: $('#rutin'), time: '20:00', label: 'Rutin' },
  { el: $('#aksam'), time: '22:00', label: 'Dinlenme' },
  { el: $('#bulten'), time: '23:00', label: 'Gece' },
];
let lastStop = -1;

function updateJourney() {
  const vh = window.innerHeight;
  const mid = vh * 0.5;

  // aktif bölüm
  let activeChapter = null;
  chapters.forEach((c) => {
    if (c.getBoundingClientRect().top < vh * 0.6) activeChapter = c.dataset.chapter;
  });
  $$('#horizon-stops a').forEach((a) => a.classList.toggle('is-active', a.hash === `#${activeChapter}`));

  // hikâye bölümünün ışığı, okunan bölüme göre değişir
  const toneEl = chapters.filter((c) => c.closest('#hikaye')).reverse().find((c) => c.getBoundingClientRect().top < vh * 0.6);
  story.dataset.tone = toneEl ? toneEl.dataset.tone : 'sabah';

  // pusula
  let idx = 0;
  STOPS.forEach((s, i) => {
    if (s.el && s.el.getBoundingClientRect().top < mid) idx = i;
  });
  if (idx !== lastStop) {
    lastStop = idx;
    $('#compass-time').textContent = STOPS[idx].time;
    $('#compass-label').textContent = STOPS[idx].label;
  }
  const docH = document.documentElement.scrollHeight - vh;
  const f = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
  const pt = compassArc.getPointAtLength(compassLen * f);
  compassDot.setAttribute('cx', pt.x.toFixed(2));
  compassDot.setAttribute('cy', pt.y.toFixed(2));
  compass.classList.toggle('is-on', window.scrollY > vh * 0.6);
  compass.classList.toggle('is-night', header.dataset.theme === 'dark');

  // hafif derinlik: ürün iç görselleri (yalnızca geniş ekranda)
  if (!reduceMotion.matches && window.innerWidth > 760) {
    $$('[data-depth]').forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const raw = (r.top + r.height / 2 - mid) * Number(el.dataset.depth);
      el.style.setProperty('--depth', `${Math.max(-24, Math.min(24, raw)).toFixed(1)}px`);
    });
  }
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateHeader();
    updateJourney();
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  placeHorizon();
  onScroll();
});
onScroll();

/* ---------------- Reveal ---------------- */
function setupReveal() {
  const els = $$('.reveal:not(.is-in)');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );
  els.forEach((el) => io.observe(el));
}
document.documentElement.classList.add('js');
setupReveal();

// Azaltılmış hareket: hero yörüngesindeki SVG animasyonunu durdur.
function syncMotion() {
  const svg = $('.hero-ring');
  if (!svg) return;
  reduceMotion.matches ? svg.pauseAnimations() : svg.unpauseAnimations();
}
syncMotion();
reduceMotion.addEventListener?.('change', syncMotion);
