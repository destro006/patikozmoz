import '@fontsource-variable/rubik/wght.css';
import '@fontsource-variable/figtree/wght.css';
import './styles.css';

import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { PRODUCTS, CATEGORIES, LABELS } from './data.js';
import { pictureHTML, esc } from './picture.js';
import { recommend } from './recommend.js';
import { createCart } from './cart.js';
import { setupMotion, setupReveal } from './motion.js';

gsap.registerPlugin(Flip);

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
document.documentElement.classList.add('js');

export const formatPrice = (n) => `₺ ${(Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0).toLocaleString('tr-TR')}`;
const speciesText = (p) => p.species.map((s) => LABELS.species[s]).join(' ve ');
const cap = (s) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
const lower = (s) => s.toLocaleLowerCase('tr-TR');
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------------- Bildirim ---------------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
}

/* ---------------- Diyalog yardımcıları ---------------- */
function openDialog(d, returnTo = document.activeElement) {
  d._returnTo = returnTo;
  if (!d.open) d.showModal();
  document.documentElement.classList.add('has-modal');
}
function closeDialog(d, after) {
  if (!d.open) return after?.();
  const done = () => {
    d.classList.remove('is-closing');
    d.close();
    after?.();
  };
  if (reduceMotion.matches) return done();
  d.classList.add('is-closing');
  setTimeout(done, 180);
}
$$('dialog').forEach((d) => {
  d.addEventListener('close', () => {
    if (!$$('dialog').some((x) => x.open)) document.documentElement.classList.remove('has-modal');
    const t = d._returnTo;
    d._returnTo = null;
    if (t && document.contains(t)) t.focus({ preventScroll: true });
  });
  // Escape: kapanış animasyonuyla kapat, odak tetikleyiciye dönsün
  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeDialog(d);
  });
  d.addEventListener('click', (e) => {
    if (e.target === d) return closeDialog(d);
    if (e.target.closest('button[data-close]')) return closeDialog(d);
    const a = e.target.closest('a[href^="#"]');
    if (a) {
      d._returnTo = null;
      closeDialog(d);
    }
  });
});

/* ---------------- Favoriler (yerel) ---------------- */
const FAV_KEY = 'patikozmos-fav-v1';
let favs = new Set();
try {
  favs = new Set((JSON.parse(localStorage.getItem(FAV_KEY) || '[]') || []).filter((id) => byId[id]));
} catch {
  favs = new Set();
}
function toggleFav(id) {
  const p = byId[id];
  if (!p) return;
  favs.has(id) ? favs.delete(id) : favs.add(id);
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));
  } catch {
    /* gizli sekme: bellekte devam eder */
  }
  syncFavs();
  toast(favs.has(id) ? `${p.name} favorilere eklendi` : `${p.name} favorilerden çıkarıldı`);
}
function syncFavs() {
  $$('[data-fav]').forEach((b) => {
    const on = favs.has(b.dataset.fav);
    const name = byId[b.dataset.fav]?.name;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? `${name}: favorilerden çıkar` : `${name}: favorilere ekle`);
  });
  const badge = $('#fav-count');
  badge.textContent = favs.size;
  badge.hidden = favs.size === 0;
  $('#fav-trigger .sr-only').textContent = `Favoriler (${favs.size})`;
  renderFavDialog();
}
const thumb = (p, cls = 'mini-thumb') => `<span class="${cls}">${pictureHTML(p.image, { alt: '', sizes: '96px' })}</span>`;
function miniItem(p, extra = '') {
  return `<li class="mini-item">
    ${thumb(p)}
    <button class="mini-open" type="button" data-view="${p.id}"><strong>${esc(p.name)}</strong><span>${esc(p.category)} · ${formatPrice(p.price)}</span></button>
    ${extra}
  </li>`;
}
function renderFavDialog() {
  const body = $('#fav-body');
  const list = [...favs].map((id) => byId[id]);
  body.innerHTML = list.length
    ? `<ul class="mini-list">${list
        .map((p) => miniItem(p, `<button class="link-btn" type="button" data-fav-remove="${p.id}">Çıkar<span class="sr-only">: ${esc(p.name)}</span></button>`))
        .join('')}</ul>`
    : `<div class="empty"><strong>Henüz favori yok.</strong><p>Ürün kartlarındaki kalp ile beğendiklerinizi burada toplayabilirsiniz.</p></div>`;
}
$('#fav-trigger').addEventListener('click', (e) => {
  renderFavDialog();
  openDialog($('#fav-dialog'), e.currentTarget);
  $('#fav-dialog [data-close]').focus();
});
$('#fav-dialog').addEventListener('click', (e) => {
  const r = e.target.closest('[data-fav-remove]');
  if (!r) return;
  toggleFav(r.dataset.favRemove);
  requestAnimationFrame(() => ($('#fav-dialog [data-fav-remove]') || $('#fav-dialog [data-close]')).focus());
});

/* ---------------- Sepet ---------------- */
const cart = createCart(PRODUCTS);
const bagCount = $('#bag-count');
const drawer = $('#cart-drawer');

// Ürün görselinden sepet göstergesine kısa bir uçuş (yalnızca süs; yardımcı teknolojiden gizli)
function flyToCart(fromEl, product) {
  if (reduceMotion.matches || !fromEl) return;
  const src = fromEl.getBoundingClientRect();
  const dst = bagCount.getBoundingClientRect();
  if (!src.width || !dst.width) return;
  const size = 72;
  const clone = document.createElement('div');
  clone.className = 'fly-clone';
  clone.setAttribute('aria-hidden', 'true');
  clone.innerHTML = pictureHTML(product.image, { alt: '', sizes: '72px' });
  Object.assign(clone.style, { left: '0px', top: '0px', width: `${size}px`, height: `${size}px` });
  document.body.appendChild(clone);
  const sx = src.left + src.width / 2 - size / 2;
  const sy = src.top + src.height / 2 - size / 2;
  const ex = dst.left + dst.width / 2 - size / 2;
  const ey = dst.top + dst.height / 2 - size / 2;
  const mx = (sx + ex) / 2;
  const my = Math.min(sy, ey) - 90;
  const anim = clone.animate(
    [
      { transform: `translate(${sx}px, ${sy}px) scale(1)`, opacity: 1 },
      { transform: `translate(${mx}px, ${my}px) scale(0.75)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${ex}px, ${ey}px) scale(0.3)`, opacity: 0.25 },
    ],
    { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }
  );
  anim.onfinish = anim.oncancel = () => clone.remove();
}

function addToCart(id, qty = 1, sourceEl) {
  const p = byId[id];
  if (!p) return;
  cart.add(id, qty);
  bagCount.classList.remove('bump');
  void bagCount.offsetWidth;
  bagCount.classList.add('bump');
  flyToCart(sourceEl, p);
  toast(`${p.name} sepete eklendi · sepette ${cart.count()} ürün`);
}

function confirmButton(btn) {
  if (!btn || btn.dataset.busy) return;
  btn.dataset.busy = '1';
  const html = btn.innerHTML;
  btn.classList.add('is-added');
  btn.innerHTML = btn.classList.contains('add-btn') ? '<span aria-hidden="true">✓</span><span class="sr-only">Eklendi</span>' : 'Eklendi <span aria-hidden="true">✓</span>';
  setTimeout(() => {
    btn.innerHTML = html;
    btn.classList.remove('is-added');
    delete btn.dataset.busy;
  }, 1300);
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
        <img src="/icons/paw.svg" alt="" width="64" height="64" />
        <strong>Sepetiniz şimdilik boş.</strong>
        <p>Seçkiden beğendiklerinizi ekleyin; burada toplanır.</p>
        <a class="pill pill--mint" href="#urunler">Seçkiye göz at</a>
      </div>`;
    return;
  }
  body.innerHTML = `<ul class="cart-list">${items
    .map(
      ({ product: p, qty }) => `
      <li class="cart-item">
        <div class="cart-thumb">${pictureHTML(p.image, { alt: '', sizes: '80px' })}</div>
        <div>
          <p class="cart-name">${esc(p.name)}</p>
          <p class="cart-unit">${formatPrice(p.price)} / adet · örnek fiyat</p>
          <div class="qty qty--sm" role="group" aria-label="${esc(p.name)} adedi">
            <button type="button" data-qty="-1" data-id="${p.id}" aria-label="Bir azalt">−</button>
            <output aria-live="polite">${qty}</output>
            <button type="button" data-qty="1" data-id="${p.id}" aria-label="Bir artır">+</button>
          </div>
        </div>
        <div class="cart-right">
          <span>${formatPrice(p.price * qty)}</span>
          <button type="button" class="link-btn" data-remove="${p.id}">Kaldır<span class="sr-only">: ${esc(p.name)}</span></button>
        </div>
      </li>`
    )
    .join('')}</ul>`;
}
cart.subscribe(renderCart);
renderCart();

$('#bag-trigger').addEventListener('click', (e) => {
  openDialog(drawer, e.currentTarget);
  $('[data-close]', drawer).focus();
});
drawer.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.qty) {
    const { id, qty } = t.dataset;
    cart.change(id, Number(qty));
    requestAnimationFrame(() => ($(`[data-id="${id}"][data-qty="${qty}"]`, drawer) || $('[data-close]', drawer)).focus());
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
    msg.textContent = 'Panoya erişilemedi. Sepetiniz yalnızca bu tarayıcıda tutuluyor; sipariş gönderilmedi.';
  }
});

/* ---------------- Ürün detayı ---------------- */
const pd = $('#product-dialog');
function viewsOf(p) {
  const v = [{ image: p.image, alt: p.alt, label: 'Ürün', pack: true }];
  if (p.scene) v.push({ image: p.scene, alt: p.sceneAlt, label: 'Ortamında', pack: false });
  return v;
}
function mainView(v) {
  return pictureHTML(v.image, { alt: v.alt, sizes: '(min-width: 900px) 540px, 100vw' });
}
function openProduct(id, trigger) {
  const p = byId[id];
  if (!p) return;
  const d = p.details;
  const views = viewsOf(p);
  const spec = (label, val) => {
    const pending = /teyit edildikten sonra/.test(val);
    return `<div><dt>${label}</dt><dd class="${pending ? 'is-pending' : ''}">${esc(val)}</dd></div>`;
  };
  $('#pd-content').innerHTML = `
    <div class="pd-media">
      <div class="pd-main is-pack" id="pd-main">${mainView(views[0])}</div>
      ${
        views.length > 1
          ? `<div class="pd-thumbs" role="group" aria-label="Ürün görünümleri">${views
              .map(
                (v, i) =>
                  `<button type="button" data-pdview="${i}" aria-pressed="${i === 0}"><span class="t-img ${v.pack ? 't-img--pack' : ''}">${pictureHTML(v.image, { alt: '', sizes: '64px' })}</span>${v.label}</button>`
              )
              .join('')}</div>`
          : ''
      }
    </div>
    <div class="pd-side">
      <div class="pd-top">
        <span class="chip">${esc(p.category)}</span>
        <button class="icon-btn icon-btn--sm" type="button" data-close aria-label="Ürün detayını kapat">×</button>
      </div>
      <div class="pd-scroll">
        <h2 class="pd-title" id="pd-title">${esc(p.name)}</h2>
        <p class="pd-tag">${esc(p.tagline)}</p>
        <p class="pd-benefit">${esc(p.benefit)}</p>
        <dl class="pd-specs">
          ${spec('Kimler için', d.suitability)}
          ${
            d.material === d.size && d.size === d.care
              ? spec('Malzeme, ölçü ve bakım', d.material) // hepsi teyit bekliyorsa tek satırda, tekrar etmeden
              : [spec('Malzeme', d.material), spec('Ölçü', d.size), spec('Bakım', d.care)].join('')
          }
        </dl>
      </div>
      <div class="pd-buy">
        <p class="pd-price">${formatPrice(p.price)}<small>Örnek önizleme fiyatı</small></p>
        <div class="qty" role="group" aria-label="Adet">
          <button type="button" data-pdqty="-1" aria-label="Bir azalt">−</button>
          <output id="pd-qty" aria-live="polite">1</output>
          <button type="button" data-pdqty="1" aria-label="Bir artır">+</button>
        </div>
        <button class="fav-btn pd-fav" type="button" data-fav="${p.id}" aria-pressed="false">${HEART}</button>
        <button class="pill pill--mint" type="button" data-pd-add="${p.id}"><img src="/icons/cart.svg" alt="" width="24" height="24" /> Sepete ekle</button>
      </div>
    </div>`;
  pd._views = views;
  syncFavs();
  openDialog(pd, trigger);
  $('[data-close]', pd).focus();
}

pd.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t || t.matches('[data-close]')) return;
  const out = $('#pd-qty', pd);
  if (t.dataset.pdqty) out.textContent = Math.min(9, Math.max(1, Number(out.textContent) + Number(t.dataset.pdqty)));
  if (t.dataset.pdview) {
    const v = pd._views[Number(t.dataset.pdview)];
    const main = $('#pd-main', pd);
    main.innerHTML = mainView(v);
    main.classList.toggle('is-pack', v.pack);
    main.classList.toggle('is-photo', !v.pack);
    $$('[data-pdview]', pd).forEach((b) => b.setAttribute('aria-pressed', String(b === t)));
  }
  if (t.dataset.pdAdd) {
    const id = t.dataset.pdAdd;
    const qty = Number(out.textContent);
    const src = $('#pd-main img', pd);
    const r = src?.getBoundingClientRect();
    closeDialog(pd, () => {
      // görsel kaybolmadan önceki konumdan uçur
      const ghost = r && Object.assign(document.createElement('div'), { style: `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px` });
      if (ghost) document.body.appendChild(ghost);
      addToCart(id, qty, ghost);
      ghost?.remove();
    });
  }
});

/* ---------------- Genel ürün eylemleri ---------------- */
document.addEventListener('click', (e) => {
  const fav = e.target.closest('[data-fav]');
  if (fav) return toggleFav(fav.dataset.fav);
  const view = e.target.closest('[data-view]');
  if (view) {
    const dlg = view.closest('dialog');
    if (dlg) {
      // arama/favori listesinden açılınca: önce listeyi kapat, detay kapanınca odak liste düğmesine dönsün
      const back = dlg._returnTo;
      dlg._returnTo = null;
      closeDialog(dlg, () => openProduct(view.dataset.view, back));
      return;
    }
    return openProduct(view.dataset.view, view);
  }
  const add = e.target.closest('[data-add]');
  if (add) {
    const host = add.closest('.product, .rec');
    addToCart(add.dataset.add, 1, host?.querySelector('img') || add);
    confirmButton(add);
  }
});

/* ---------------- Seçki ve kategori filtresi ---------------- */
const grid = $('#product-grid');
const filtersEl = $('#filters');
let activeCat = null;

grid.innerHTML = PRODUCTS.map((p, i) => {
  const visual = p.scene
    ? `<button class="product-visual" type="button" data-view="${p.id}" aria-label="${esc(p.name)}: ayrıntıları gör">${pictureHTML(p.scene, {
        alt: p.sceneAlt,
        sizes: '(min-width: 1100px) 31vw, (min-width: 760px) 46vw, 92vw',
      })}</button>`
    : `<button class="product-visual product-visual--pack" type="button" data-view="${p.id}" aria-label="${esc(p.name)}: ayrıntıları gör">${pictureHTML(p.image, {
        alt: p.alt,
        sizes: '(min-width: 1100px) 40vw, (min-width: 760px) 46vw, 92vw',
      })}</button>`;
  return `
  <li class="product ${p.scene ? '' : 'product--wide'}" data-cat="${esc(p.category)}" data-flip-id="${p.id}" style="--i:${i % 3}">
    <article class="product-shell" aria-labelledby="pn-${p.id}">
      ${visual}
      <button class="fav-btn" type="button" data-fav="${p.id}" aria-pressed="false">${HEART}</button>
      <div class="product-info">
        <div class="product-text">
          <h3 class="product-name" id="pn-${p.id}">${esc(p.name)}</h3>
          <p class="product-tag">${esc(p.tagline)}</p>
          <p class="product-price">${formatPrice(p.price)}<small>örnek fiyat</small></p>
        </div>
        <button class="add-btn" type="button" data-add="${p.id}" aria-label="${esc(p.name)}: sepete ekle"><img src="/icons/cart.svg" alt="" width="26" height="26" /></button>
      </div>
    </article>
  </li>`;
}).join('');

function applyFilter(cat, { animate = true, reveal = false } = {}) {
  activeCat = cat || null;
  $$('.cat', filtersEl).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === activeCat)));
  const cards = $$('.product', grid);
  cards.forEach((c) => c.classList.add('is-in')); // filtre sonrası hiçbir kart gizli giriş durumunda kalmasın
  const state = animate && !reduceMotion.matches ? Flip.getState(cards) : null;
  let shown = 0;
  cards.forEach((c) => {
    const on = !activeCat || c.dataset.cat === activeCat;
    c.hidden = !on;
    if (on) shown++;
  });
  grid.classList.toggle('is-filtered', !!activeCat);
  $('#filter-result-count').textContent = activeCat ? `${activeCat} · ${shown} ürün gösteriliyor` : `${shown} ürün`;
  $('#filter-clear').hidden = !activeCat;
  if (state) {
    Flip.from(state, {
      duration: 0.34,
      ease: 'power2.out',
      absolute: true,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out', clearProps: 'opacity,transform' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.2 }),
    });
  }
  if (reveal) {
    // kapsüller görünür kalsın, kartlar onların hemen altında görünsün
    const cats = $('.categories');
    const gridTop = grid.getBoundingClientRect().top;
    if (gridTop > innerHeight * 0.75 || gridTop < 0) cats.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }
}
filtersEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-filter]');
  if (!b) return;
  applyFilter(b.dataset.filter === activeCat ? null : b.dataset.filter, { reveal: true });
});
$('#filter-clear').addEventListener('click', () => {
  const prev = activeCat;
  applyFilter(null);
  $(`.cat[data-filter="${prev}"]`, filtersEl)?.focus({ preventScroll: true });
});
// CATEGORIES ile kapsüllerin eşleştiğini doğrula (tek doğruluk kaynağı)
if ($$('.cat', filtersEl).some((b) => !CATEGORIES.includes(b.dataset.filter))) console.warn('Kategori kapsülleri veriyle eşleşmiyor');

/* ---------------- Ürünler menüsü ---------------- */
const menuBtn = $('#products-menu-btn');
const menu = $('#products-menu');
function setMenu(open, focusBtn) {
  menuBtn.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
  if (open) $('a', menu).focus();
  else if (focusBtn) menuBtn.focus();
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  setMenu(false);
  applyFilter(a.dataset.menuFilter || null, { animate: false });
});
menu.addEventListener('keydown', (e) => {
  const links = $$('a', menu);
  const i = links.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    links[(i + 1) % links.length].focus();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    links[(i - 1 + links.length) % links.length].focus();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) setMenu(false, true);
});
document.addEventListener('click', (e) => {
  if (!menu.hidden && !e.target.closest('.has-menu')) setMenu(false);
});
document.addEventListener('focusin', (e) => {
  if (!menu.hidden && !e.target.closest('.has-menu')) setMenu(false);
});

/* ---------------- Arama (yerel katalog) ---------------- */
const searchDlg = $('#search-dialog');
const searchIn = $('#search-input');
const haystack = (p) => lower([p.name, p.category, p.tagline, p.benefit, p.keywords, speciesText(p)].join(' '));
function renderSearch() {
  const q = lower(searchIn.value.trim());
  const terms = q.split(/\s+/).filter(Boolean);
  const res = PRODUCTS.filter((p) => terms.every((t) => haystack(p).includes(t)));
  $('#search-results').innerHTML = res.map((p) => miniItem(p)).join('');
  $('#search-status').textContent = !q
    ? `Seçkide ${PRODUCTS.length} ürün var.`
    : res.length
      ? `“${searchIn.value.trim()}” için ${res.length} ürün bulundu.`
      : `“${searchIn.value.trim()}” için sonuç yok. Beslenme, oyun, yürüyüş veya dinlenme gibi kategori adlarıyla deneyin.`;
}
$('#search-trigger').addEventListener('click', (e) => {
  renderSearch();
  openDialog(searchDlg, e.currentTarget);
  searchIn.focus();
});
searchIn.addEventListener('input', renderSearch);

/* ---------------- Pati Rutini ---------------- */
const form = $('#routine-form');
function renderRoutine() {
  const fd = new FormData(form);
  const sel = { species: fd.get('species'), rhythm: fd.get('rhythm'), focus: fd.get('focus') };
  const { matches, alternatives } = recommend(sel, PRODUCTS);
  const sp = lower(LABELS.species[sel.species]);
  const item = (r, i) => {
    const p = r.product;
    const chips = [
      [LABELS.species[sel.species], p.species.includes(sel.species)],
      [cap(LABELS.rhythm[sel.rhythm]), p.rhythms.includes(sel.rhythm)],
      [cap(LABELS.focus[sel.focus]), p.priorities.includes(sel.focus)],
    ];
    return `
    <li class="rec" style="--i:${i}">
      <div class="rec-thumb">${pictureHTML(p.image, { alt: '', sizes: '120px' })}</div>
      <div>
        <h3 class="rec-name">${esc(p.name)}</h3>
        <p class="rec-meta">${esc(p.category)} · ${formatPrice(p.price)} örnek fiyat</p>
        <ul class="rec-why" aria-label="Seçimlerinizle eşleşme">${chips
          .map(([t, ok]) => `<li class="${ok ? '' : 'is-miss'}">${ok ? '✓' : '–'} ${esc(t)}<span class="sr-only">${ok ? ': uygun' : ': bu seçim için değil'}</span></li>`)
          .join('')}</ul>
        <div class="rec-actions">
          <button class="pill pill--ivory" type="button" data-view="${p.id}">İncele<span class="sr-only">: ${esc(p.name)}</span></button>
          <button class="pill pill--mint" type="button" data-add="${p.id}">Sepete ekle<span class="sr-only">: ${esc(p.name)}</span></button>
        </div>
      </div>
    </li>`;
  };
  const summary = $('#routine-summary');
  if (matches.length) {
    summary.innerHTML = `<strong>${esc(cap(LABELS.rhythm[sel.rhythm]))} bir ${esc(sp)}</strong> ve <strong>${esc(LABELS.focus[sel.focus])}</strong> önceliği için seçkide ${matches.length} uygun ürün var:`;
    $('#rec-list').innerHTML = matches.map(item).join('');
  } else {
    summary.innerHTML = `<span class="result-empty">Bu seçim için seçkide uygun ürün yok.</span>Bu önizlemede ${esc(sp)}ler için ${esc(LABELS.focus[sel.focus])} ürünü bulunmuyor. ${
      alternatives.length ? 'Günlük ritmine uyan yakın seçenekler:' : 'Başka bir öncelik seçmeyi deneyin.'
    }`;
    $('#rec-list').innerHTML = alternatives.map(item).join('');
  }
}
form.addEventListener('change', renderRoutine);
renderRoutine();

/* ---------------- Bülten (yalnızca yerel önizleme) ---------------- */
const newsForm = $('#news-form');
const emailIn = $('#news-email');
const newsMsg = $('#news-msg');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
newsForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = emailIn.value.trim();
  newsMsg.className = 'form-msg';
  if (!v) newsMsg.textContent = 'Lütfen bir e-posta adresi yazın.';
  else if (!EMAIL_RE.test(v)) newsMsg.textContent = 'Bu adres eksik görünüyor. Örnek: isim@alanadi.com';
  else {
    emailIn.setAttribute('aria-invalid', 'false');
    newsMsg.classList.add('is-ok');
    newsMsg.textContent = `Adres biçimi geçerli: ${v}. Bu bir önizleme olduğu için hiçbir yere gönderilmedi ve kaydedilmedi.`;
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

/* ---------------- Başlık durumu ---------------- */
const header = $('#site-header');
const navLinks = [
  ['top', $('.site-nav a[href="#top"]')],
  ['urunler', menuBtn],
  ['rutin', $('.site-nav a[href="#rutin"]')],
];
function onScroll() {
  header.classList.toggle('is-scrolled', window.scrollY > 8);
  let cur = 'top';
  for (const [id] of navLinks) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top < innerHeight * 0.45) cur = id;
  }
  navLinks.forEach(([id, el]) => {
    const on = id === cur;
    el.classList.toggle('is-current', on);
    if (el.tagName === 'A') on ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current');
  });
}
let ticking = false;
addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScroll();
      ticking = false;
    });
  },
  { passive: true }
);
onScroll();

/* ---------------- Panelden gelen bağlantılar ---------------- */
// /#sepet → sepeti aç; /?urun=<id>#urunler → ürün ayrıntısını aç
function handleDeepLink() {
  const id = new URLSearchParams(location.search).get('urun');
  if (id && byId[id]) {
    history.replaceState(null, '', location.pathname + location.hash);
    const card = $(`.product-visual[data-view="${id}"]`);
    openProduct(id, card);
  } else if (location.hash === '#sepet') {
    history.replaceState(null, '', location.pathname);
    openDialog(drawer, $('#bag-trigger'));
    $('[data-close]', drawer).focus();
  }
}
handleDeepLink();
addEventListener('hashchange', () => location.hash === '#sepet' && handleDeepLink());

/* ---------------- Hareket ---------------- */
syncFavs();
setupMotion({ reduceMotion, finePointer });
setupReveal({ reduceMotion, selector: '.cat, .product, .routine-card, .app-card, .news-card' });
