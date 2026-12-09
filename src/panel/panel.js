import '@fontsource-variable/rubik/wght.css';
import '@fontsource-variable/figtree/wght.css';
import '../styles.css';
import './panel.css';

import { PRODUCTS, LABELS } from '../data.js';
import { pictureHTML, esc } from '../picture.js';
import { createCart } from '../cart.js';
import { createStore } from './store.js';
import { dayKey, addDays, diffDays, parseDay, relativeDay, mealPlan, ageText, streak, buildICS, REPEATS, REMINDER_TYPES, validateBackup } from './logic.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');

const store = createStore();
const VIEWS = ['bugun', 'hatirlatici', 'ogun', 'kimlik', 'dostlar'];
let view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'bugun';
let editingRoutine = false;
let clockTimer = 0;

const trDate = (key, opts) => parseDay(key).toLocaleDateString('tr-TR', opts);
const SPECIES = LABELS.species;

/* ---------------- ortak yardımcılar ---------------- */
const toastEl = $('#toast');
let toastT;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-on');
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
}
function openDialog(d, returnTo = document.activeElement) {
  d._returnTo = returnTo;
  if (!d.open) d.showModal();
  document.documentElement.classList.add('has-modal');
}
function closeDialog(d) {
  if (!d.open) return;
  const done = () => {
    d.classList.remove('is-closing');
    d.close();
  };
  if (reduceMotion.matches) return done();
  d.classList.add('is-closing');
  setTimeout(done, 170);
}
$$('dialog').forEach((d) => {
  d.addEventListener('close', () => {
    if (!$$('dialog').some((x) => x.open)) document.documentElement.classList.remove('has-modal');
    const t = d._returnTo;
    d._returnTo = null;
    if (t && document.contains(t)) t.focus({ preventScroll: true });
    else $('#view').focus({ preventScroll: true });
  });
  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeDialog(d);
  });
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('button[data-close]')) closeDialog(d);
  });
});
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
let confirmFn = null;
function confirmAction(text, okLabel, fn, returnTo) {
  $('#confirm-text').textContent = text;
  $('#confirm-ok').textContent = okLabel;
  confirmFn = fn;
  openDialog($('#confirm-dialog'), returnTo);
  $('#confirm-dialog [data-close]').focus();
}
$('#confirm-ok').addEventListener('click', () => {
  const fn = confirmFn;
  confirmFn = null;
  const d = $('#confirm-dialog');
  d._returnTo = null;
  closeDialog(d);
  fn?.();
});
const avatar = (p, cls = '') =>
  p.photo
    ? `<span class="avatar ${cls}"><img src="${esc(p.photo)}" alt="" /></span>`
    : `<span class="avatar avatar--${p.species} ${cls}" aria-hidden="true">${esc(p.name.charAt(0).toLocaleUpperCase('tr-TR'))}</span>`;
const icon = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2m-7 0 .8 12h8.4L17 7"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4m8-4v4M3.5 10h17M12 13v4m-2-2h4"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
};

/* ---------------- sepet sayacı (mağazayla ortak yerel sepet) ---------------- */
const cart = createCart(PRODUCTS);
function syncCart() {
  const n = cart.count();
  $('#bag-count').textContent = n;
  $('#bag-sr').textContent = `: sepette ${n} ürün`;
}
syncCart();
addEventListener('storage', (e) => e.key === 'patikozmos-cart-v2' && location.reload());

/* ---------------- dost seçici ve sekmeler ---------------- */
function renderPetSwitch() {
  const { pets, activePetId } = store.state;
  const el = $('#pet-switch');
  el.hidden = pets.length === 0;
  el.innerHTML =
    pets
      .map(
        (p) =>
          `<button class="pet-chip" type="button" data-pet="${p.id}" data-k="pet-${p.id}" aria-pressed="${p.id === activePetId}">${avatar(p)}<span>${esc(p.name)}</span></button>`
      )
      .join('') + `<button class="pet-chip pet-chip--add" type="button" data-act="add-pet" data-k="add-pet">${icon.plus}<span>Dost ekle</span></button>`;
}
function renderTabs() {
  const none = store.state.pets.length === 0;
  $('#panel-tabs').hidden = none;
  $('#panel-layout').classList.toggle('is-onboarding', none);
  $$('#panel-tabs a').forEach((a) => {
    const on = a.dataset.view === view;
    a.classList.toggle('is-current', on);
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
}

/* ---------------- görünümler ---------------- */
function greeting() {
  const h = new Date().getHours();
  return h < 11 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
}
function itemsFor(p) {
  const items = p.routine.map((r) => ({ ...r, removable: true }));
  if (p.meal) {
    const plan = mealPlan(p.meal);
    if (plan.ok) plan.meals.forEach((m, i) => items.push({ id: `meal-${i}`, label: `Öğün ${m.time} · ${m.grams} g`, meal: true }));
  }
  return items;
}
function completeOn(p, key) {
  const items = itemsFor(p);
  const done = store.log(p.id, key).done;
  return items.length > 0 && items.every((it) => done.includes(it.id));
}
function ring(ratio) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${r}" class="ring-bg"/><circle cx="40" cy="40" r="${r}" class="ring-fg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - ratio)).toFixed(1)}"/></svg>`;
}
const fmtClock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`;
};
const timeOf = (ms) => new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

function viewToday(p) {
  const today = dayKey();
  const l = store.log(p.id, today);
  const items = itemsFor(p);
  const done = items.filter((i) => l.done.includes(i.id)).length;
  const ratio = items.length ? done / items.length : 0;
  const st = streak((k) => completeOn(p, k), today);
  const timer = store.state.timer;
  const running = timer && timer.petId === p.id;
  const otherRunning = timer && timer.petId !== p.id ? store.pet(timer.petId) : null;
  const walkMin = l.walks.reduce((s, w) => s + w.min, 0);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((k) => {
    const lg = store.log(p.id, k);
    const its = itemsFor(p);
    const d = its.filter((i) => lg.done.includes(i.id)).length;
    return { k, r: its.length ? d / its.length : 0, min: lg.walks.reduce((s, w) => s + w.min, 0) };
  });
  const maxMin = Math.max(30, ...days.map((d) => d.min));
  const upcoming = store.state.reminders
    .filter((r) => r.petId === p.id)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  const picks = PRODUCTS.filter((x) => x.species.includes(p.species));

  return `
  <div class="view-head">
    <h2 class="view-title" id="view-title">${greeting()}, ${esc(p.name)}!</h2>
    <p class="view-sub">${trDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
  </div>
  <div class="today-grid">
    <article class="card card--routine">
      <div class="routine-top">
        <div class="ring-wrap">${ring(ratio)}<span class="ring-num"><strong>${done}</strong>/${items.length}</span></div>
        <div>
          <h3 class="card-title">Günlük rutin</h3>
          <p class="card-sub">${done === items.length && items.length ? 'Bugünkü rutin tamam. Harika!' : `${items.length - done} adım kaldı`}${st > 1 ? ` · <strong>${st} gündür</strong> eksiksiz` : ''}</p>
        </div>
      </div>
      <ul class="checklist">
        ${items
          .map(
            (it) => `<li class="check-row ${it.meal ? 'is-meal' : ''}">
              <label class="check">
                <input type="checkbox" data-done="${it.id}" data-k="chk-${it.id}" ${l.done.includes(it.id) ? 'checked' : ''} />
                <span class="check-box" aria-hidden="true">${icon.check}</span>
                <span class="check-label">${esc(it.label)}</span>
              </label>
              ${
                editingRoutine && it.removable
                  ? `<button class="icon-btn icon-btn--xs" type="button" data-remove-item="${it.id}" data-k="rm-${it.id}" aria-label="${esc(it.label)}: listeden çıkar">${icon.trash}</button>`
                  : ''
              }
            </li>`
          )
          .join('')}
      </ul>
      ${
        editingRoutine
          ? `<form class="inline-form" id="add-item-form">
              <label class="sr-only" for="new-item">Yeni rutin adımı</label>
              <input id="new-item" type="text" maxlength="40" placeholder="Örn. Diş fırçalama" data-k="new-item" />
              <button class="pill pill--mint" type="submit" data-k="add-item">Ekle</button>
            </form>`
          : ''
      }
      <div class="card-foot">
        <button class="text-btn" type="button" data-act="edit-routine" data-k="edit-routine" aria-pressed="${editingRoutine}">${editingRoutine ? 'Düzenlemeyi bitir' : 'Listeyi düzenle'}</button>
        ${p.meal ? '' : '<a class="text-btn" href="#ogun">Öğün planı ekle</a>'}
      </div>
    </article>

    <article class="card card--walk">
      <h3 class="card-title">Yürüyüş ve oyun süresi</h3>
      <p class="walk-clock ${running ? 'is-running' : ''}" id="walk-clock" aria-hidden="${running ? 'false' : 'true'}">${running ? fmtClock(Date.now() - timer.start) : '00:00'}</p>
      ${
        otherRunning
          ? `<p class="card-sub">${esc(otherRunning.name)} için sayaç çalışıyor.</p>`
          : `<button class="pill ${running ? 'pill--ink' : 'pill--mint'} pill--block" type="button" data-act="${running ? 'stop-walk' : 'start-walk'}" data-k="walk-btn">${running ? 'Bitir ve kaydet' : 'Sayacı başlat'}</button>
             ${running ? '<button class="text-btn" type="button" data-act="cancel-walk" data-k="cancel-walk">Kaydetmeden durdur</button>' : ''}`
      }
      <p class="card-sub walk-total">Bugün toplam <strong>${walkMin} dk</strong></p>
      ${
        l.walks.length
          ? `<ul class="walk-list">${l.walks
              .map(
                (w) =>
                  `<li><span>${timeOf(w.start)}–${timeOf(w.end)}</span><strong>${w.min} dk</strong><button class="icon-btn icon-btn--xs" type="button" data-remove-walk="${w.start}" data-k="rw-${w.start}" aria-label="${timeOf(w.start)} kaydını sil">${icon.trash}</button></li>`
              )
              .join('')}</ul>`
          : ''
      }
    </article>

    <article class="card card--week">
      <h3 class="card-title">Son 7 gün</h3>
      <ol class="week" aria-label="Son yedi günün rutin tamamlama oranı ve yürüyüş süresi">
        ${days
          .map(
            (d) => `<li class="${d.k === today ? 'is-today' : ''}">
              <span class="bar"><span class="bar-fill" style="--h:${Math.round(d.r * 100)}%"></span><span class="bar-walk" style="--h:${Math.round((d.min / maxMin) * 100)}%"></span></span>
              <span class="bar-day">${trDate(d.k, { weekday: 'short' })}</span>
              <span class="sr-only">${trDate(d.k, { weekday: 'long' })}: rutin %${Math.round(d.r * 100)}, yürüyüş ${d.min} dakika</span>
            </li>`
          )
          .join('')}
      </ol>
      <p class="legend"><span class="key key--routine"></span>Rutin <span class="key key--walk"></span>Yürüyüş/oyun</p>
    </article>

    <article class="card card--next">
      <h3 class="card-title">Yaklaşanlar</h3>
      ${
        upcoming.length
          ? `<ul class="next-list">${upcoming
              .map((r) => {
                const n = diffDays(today, r.date);
                return `<li class="${n < 0 ? 'is-late' : ''}"><strong>${esc(r.title)}</strong><span>${relativeDay(r.date, today)} · ${trDate(r.date, { day: 'numeric', month: 'long' })}</span></li>`;
              })
              .join('')}</ul>`
          : `<p class="card-sub">Henüz hatırlatıcı yok. Aşı, parazit ve bakım tarihlerini ekleyin; telefon takviminize aktarın.</p>`
      }
      <a class="pill pill--ivory" href="#hatirlatici">Hatırlatıcılar</a>
    </article>

    <article class="card card--shop">
      <h3 class="card-title">${esc(p.name)} için seçkiden</h3>
      <ul class="shop-row">
        ${picks
          .map(
            (x) => `<li><a href="/?urun=${x.id}#urunler" class="shop-item">
              <span class="shop-img">${pictureHTML(x.image, { alt: '', sizes: '120px' })}</span>
              <span class="shop-name">${esc(x.name)}</span>
              <span class="shop-cat">${esc(x.category)} · örnek fiyat ₺${x.price.toLocaleString('tr-TR')}</span>
            </a></li>`
          )
          .join('')}
      </ul>
    </article>
  </div>`;
}

function viewReminders(p) {
  const today = dayKey();
  const pets = store.state.pets;
  const all = [...store.state.reminders].sort((a, b) => a.date.localeCompare(b.date));
  const groups = [
    ['Geciken', all.filter((r) => diffDays(today, r.date) < 0)],
    ['Bu hafta', all.filter((r) => { const n = diffDays(today, r.date); return n >= 0 && n <= 7; })],
    ['Daha sonra', all.filter((r) => diffDays(today, r.date) > 7)],
  ].filter(([, list]) => list.length);
  const petName = (id) => store.pet(id)?.name || '';
  return `
  <div class="view-head view-head--row">
    <div>
      <h2 class="view-title" id="view-title">Hatırlatıcılar</h2>
      <p class="view-sub">Aşı, parazit ve bakım tarihlerini unutmayın.</p>
    </div>
    ${all.length ? `<button class="pill pill--ivory" type="button" data-act="ics-all" data-k="ics-all">${icon.cal}<span>Tümünü takvime aktar</span></button>` : ''}
  </div>
  <div class="rem-grid">
    <form class="card rem-form" id="rem-form" novalidate>
      <h3 class="card-title">Yeni hatırlatıcı</h3>
      <div class="field">
        <label for="rf-type">Ne için?</label>
        <select id="rf-type" name="type">${REMINDER_TYPES.map((t) => `<option>${t}</option>`).join('')}</select>
      </div>
      <div class="field">
        <label for="rf-title">Not <small>(isteğe bağlı)</small></label>
        <input id="rf-title" name="title" type="text" maxlength="50" placeholder="Örn. Karma aşı 2. doz" />
      </div>
      <div class="field-row">
        <div class="field">
          <label for="rf-date">Tarih</label>
          <input id="rf-date" name="date" type="date" value="${today}" required />
        </div>
        <div class="field">
          <label for="rf-repeat">Tekrar</label>
          <select id="rf-repeat" name="repeat">${Object.entries(REPEATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
        </div>
      </div>
      ${
        pets.length > 1
          ? `<div class="field"><label for="rf-pet">Dost</label><select id="rf-pet" name="pet">${pets.map((x) => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>`
          : `<input type="hidden" name="pet" value="${p.id}" />`
      }
      <p class="form-msg" id="rf-msg" role="status" aria-live="polite"></p>
      <button class="pill pill--mint pill--block" type="submit" data-k="rem-add">Hatırlatıcı ekle</button>
      <p class="fine">Aşı ve ilaç takvimini veterinerinizle belirleyin. Panel arka planda bildirim göndermez; uyarılar için hatırlatıcıyı telefon takviminize aktarın.</p>
    </form>

    <div class="rem-lists">
      ${
        groups.length
          ? groups
              .map(
                ([name, list]) => `<section class="rem-group" aria-labelledby="g-${name}">
                  <h3 class="group-title" id="g-${name}">${name} <span>${list.length}</span></h3>
                  <ul class="rem-list">${list
                    .map((r) => {
                      const n = diffDays(today, r.date);
                      return `<li class="rem ${n < 0 ? 'is-late' : n === 0 ? 'is-today' : ''}">
                        <span class="rem-date" aria-hidden="true"><strong>${parseDay(r.date).getDate()}</strong>${trDate(r.date, { month: 'short' })}</span>
                        <div class="rem-body">
                          <p class="rem-title">${esc(r.title)}</p>
                          <p class="rem-meta">${pets.length > 1 ? `${esc(petName(r.petId))} · ` : ''}${relativeDay(r.date, today)} · ${REPEATS[r.repeat]}</p>
                        </div>
                        <div class="rem-actions">
                          <button class="pill pill--mint pill--sm" type="button" data-done-rem="${r.id}" data-k="dr-${r.id}">${icon.check}<span>Yapıldı</span><span class="sr-only">: ${esc(r.title)}</span></button>
                          <button class="icon-btn icon-btn--xs" type="button" data-ics="${r.id}" data-k="ic-${r.id}" aria-label="${esc(r.title)}: takvime ekle">${icon.cal}</button>
                          <button class="icon-btn icon-btn--xs" type="button" data-del-rem="${r.id}" data-k="xr-${r.id}" aria-label="${esc(r.title)}: sil">${icon.trash}</button>
                        </div>
                      </li>`;
                    })
                    .join('')}</ul>
                </section>`
              )
              .join('')
          : `<div class="card empty-card"><img src="/icons/paw.svg" alt="" width="56" height="56" /><strong>Liste boş</strong><p>İlk hatırlatıcıyı soldaki formdan ekleyin. Tekrarlayanlar “Yapıldı” dediğinizde bir sonraki tarihe kendiliğinden geçer.</p></div>`
      }
    </div>
  </div>`;
}

function mealResultHTML(r) {
  if (!r.ok) return `<p class="form-msg is-error">${esc(r.error)}</p>`;
  return `<ol class="meal-list">${r.meals
    .map((m, i) => `<li><span class="meal-no">${i + 1}</span><span class="meal-time">${m.time}</span><span class="meal-g"><strong>${m.grams}</strong> g</span></li>`)
    .join('')}</ol><p class="meal-sum">Toplam <strong>${r.total} g</strong> · ${r.meals.length} öğün</p>`;
}
function viewMeals(p) {
  const m = p.meal || { daily: '', count: 2, first: '08:00', last: '19:00' };
  const r = mealPlan(m);
  const bowl = PRODUCTS.find((x) => x.category === 'Beslenme');
  return `
  <div class="view-head">
    <h2 class="view-title" id="view-title">Öğün planı</h2>
    <p class="view-sub">Günlük miktarı öğünlere bölün; öğünler “Bugün” listesinde işaretlenebilir hâle gelsin.</p>
  </div>
  <div class="meal-grid">
    <form class="card meal-form" id="meal-form" novalidate>
      <div class="field">
        <label for="mf-daily">Günlük toplam miktar (gram)</label>
        <input id="mf-daily" name="daily" type="number" inputmode="numeric" min="1" max="5000" step="1" value="${esc(m.daily)}" placeholder="Örn. 240" aria-describedby="mf-help" />
        <p class="help" id="mf-help">Mama paketindeki besleme tablosunda ya da veterinerinizin önerdiği günlük miktarı yazın. Panel miktar önermez.</p>
      </div>
      <fieldset class="field">
        <legend>Öğün sayısı</legend>
        <div class="choice-row">${[1, 2, 3, 4]
          .map((n) => `<label class="choice"><input type="radio" name="count" value="${n}" ${Number(m.count) === n ? 'checked' : ''} /><span>${n}</span></label>`)
          .join('')}</div>
      </fieldset>
      <div class="field-row">
        <div class="field"><label for="mf-first">İlk öğün</label><input id="mf-first" name="first" type="time" value="${m.first}" /></div>
        <div class="field"><label for="mf-last">Son öğün</label><input id="mf-last" name="last" type="time" value="${m.last}" /></div>
      </div>
      <div class="dlg-actions">
        ${p.meal ? '<button class="pill pill--ivory" type="button" data-act="meal-clear" data-k="meal-clear">Planı kaldır</button>' : ''}
        <button class="pill pill--mint" type="submit" data-k="meal-save">${p.meal ? 'Planı güncelle' : 'Kaydet ve Bugün’e ekle'}</button>
      </div>
    </form>
    <div class="card meal-result">
      <h3 class="card-title">${esc(p.name)} için öğünler</h3>
      <div id="meal-out" aria-live="polite">${m.daily ? mealResultHTML(r) : '<p class="card-sub">Günlük miktarı yazdığınızda öğünler burada görünür.</p>'}</div>
      ${
        bowl
          ? `<a class="mini-pick" href="/?urun=${bowl.id}#urunler"><span class="shop-img">${pictureHTML(bowl.image, { alt: '', sizes: '96px' })}</span><span><small>Seçkiden</small><strong>${esc(bowl.name)}</strong></span></a>`
          : ''
      }
    </div>
  </div>`;
}

function viewCard(p) {
  const c = p.card || {};
  return `
  <div class="view-head view-head--row">
    <div>
      <h2 class="view-title" id="view-title">Pati kimlik kartı</h2>
      <p class="view-sub">Kaybolmaya karşı yazdırıp tasmaya ya da cüzdana koyun.</p>
    </div>
    <button class="pill pill--mint" type="button" data-act="print" data-k="print">Kartı yazdır</button>
  </div>
  <div class="idc-grid">
    <form class="card" id="card-form" novalidate>
      <div class="field"><label for="cf-owner">Sahibinin adı</label><input id="cf-owner" name="owner" type="text" maxlength="40" autocomplete="name" value="${esc(c.owner || '')}" /></div>
      <div class="field"><label for="cf-phone">Telefon</label><input id="cf-phone" name="phone" type="tel" maxlength="20" autocomplete="tel" inputmode="tel" value="${esc(c.phone || '')}" placeholder="05xx xxx xx xx" /></div>
      <div class="field"><label for="cf-note">Önemli not <small>(alerji, çip numarası…)</small></label><textarea id="cf-note" name="note" maxlength="120" rows="3">${esc(c.note || '')}</textarea></div>
      ${p.photo ? `<label class="check check--plain"><input type="checkbox" name="showPhoto" ${c.showPhoto !== false ? 'checked' : ''} /><span class="check-box" aria-hidden="true">${icon.check}</span><span class="check-label">Fotoğrafı kartta göster</span></label>` : ''}
      <p class="fine">Bilgiler yalnızca bu cihazda saklanır ve kart yalnızca siz yazdırdığınızda paylaşılır.</p>
    </form>
    <div class="idc-wrap">${cardHTML(p)}</div>
  </div>`;
}
function cardHTML(p) {
  const c = p.card || {};
  const age = ageText(p.birth);
  return `<div class="id-card" id="id-card">
        <div class="idc-top"><img src="/icons/paw.svg" alt="" width="28" height="28" /><span>Pati kimliği</span></div>
        <div class="idc-main">
          ${p.photo && c.showPhoto !== false ? `<img class="idc-photo" src="${esc(p.photo)}" alt="${esc(p.name)} fotoğrafı" />` : avatar(p, 'avatar--card')}
          <div>
            <p class="idc-name">${esc(p.name)}</p>
            <p class="idc-meta">${SPECIES[p.species]}${age ? ` · ${age}` : ''}</p>
          </div>
        </div>
        <p class="idc-call">Beni bulursanız lütfen arayın</p>
        <p class="idc-phone">${esc(c.phone || '— telefon ekleyin —')}</p>
        <p class="idc-owner">${esc(c.owner || '')}</p>
        ${c.note ? `<p class="idc-note">${esc(c.note)}</p>` : ''}
      </div>`;
}

function weightChart(ws) {
  if (ws.length < 2) return '';
  const W = 320;
  const H = 120;
  const kgs = ws.map((w) => w.kg);
  const min = Math.min(...kgs);
  const max = Math.max(...kgs);
  const span = max - min || 1;
  const pts = ws.map((w, i) => [16 + (i * (W - 32)) / (ws.length - 1), H - 18 - ((w.kg - min) / span) * (H - 36)]);
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kilo grafiği: ${ws[0].kg} kg'dan ${ws[ws.length - 1].kg} kg'a">
    <path d="${d} L${pts[pts.length - 1][0]} ${H - 6} L${pts[0][0]} ${H - 6} Z" class="w-area"/>
    <path d="${d}" class="w-line"/>
    ${pts.map((q) => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4" class="w-dot"/>`).join('')}
  </svg>`;
}
function viewPets(p) {
  const pets = store.state.pets;
  const ws = p.weights || [];
  return `
  <div class="view-head view-head--row">
    <div>
      <h2 class="view-title" id="view-title">Dostlarım</h2>
      <p class="view-sub">Profiller, kilo takibi ve verileriniz.</p>
    </div>
    <button class="pill pill--mint" type="button" data-act="add-pet" data-k="add-pet-2">${icon.plus}<span>Dost ekle</span></button>
  </div>
  ${p.demo ? `<p class="notice">Şu an örnek veriler gösteriliyor. Kendi dostunuzu ekleyip örneği silebilirsiniz.</p>` : ''}
  <ul class="pet-list">
    ${pets
      .map((x) => {
        const last = x.weights?.[x.weights.length - 1];
        return `<li class="card pet-card ${x.id === p.id ? 'is-active' : ''}">
          ${avatar(x, 'avatar--lg')}
          <div class="pet-info">
            <p class="pet-name">${esc(x.name)}${x.demo ? ' <span class="tag">örnek</span>' : ''}</p>
            <p class="pet-meta">${SPECIES[x.species]}${x.birth ? ` · ${ageText(x.birth)}` : ''}${last ? ` · ${String(last.kg).replace('.', ',')} kg` : ''}</p>
          </div>
          <div class="pet-actions">
            ${x.id === p.id ? '<span class="tag tag--on">Seçili</span>' : `<button class="pill pill--ivory pill--sm" type="button" data-pet="${x.id}" data-k="sel-${x.id}">Seç<span class="sr-only">: ${esc(x.name)}</span></button>`}
            <button class="icon-btn icon-btn--xs" type="button" data-edit-pet="${x.id}" data-k="ed-${x.id}" aria-label="${esc(x.name)}: düzenle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/></svg></button>
            <button class="icon-btn icon-btn--xs" type="button" data-del-pet="${x.id}" data-k="dp-${x.id}" aria-label="${esc(x.name)}: sil">${icon.trash}</button>
          </div>
        </li>`;
      })
      .join('')}
  </ul>

  <div class="pets-grid">
    <section class="card" aria-labelledby="w-title">
      <h3 class="card-title" id="w-title">${esc(p.name)} · kilo takibi</h3>
      <form class="inline-form" id="weight-form" novalidate>
        <div class="field"><label for="wf-date">Tarih</label><input id="wf-date" name="date" type="date" value="${dayKey()}" max="${dayKey()}" /></div>
        <div class="field"><label for="wf-kg">Kilo (kg)</label><input id="wf-kg" name="kg" type="text" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="Örn. 12,4" /></div>
        <button class="pill pill--mint" type="submit" data-k="w-add">Kaydet</button>
      </form>
      <p class="form-msg" id="wf-msg" role="status" aria-live="polite"></p>
      ${weightChart(ws)}
      ${
        ws.length
          ? `<ul class="w-list">${[...ws]
              .reverse()
              .slice(0, 8)
              .map(
                (w) =>
                  `<li><span>${trDate(w.date, { day: 'numeric', month: 'long', year: 'numeric' })}</span><strong>${String(w.kg).replace('.', ',')} kg</strong><button class="icon-btn icon-btn--xs" type="button" data-del-w="${w.date}" data-k="dw-${w.date}" aria-label="${trDate(w.date, { day: 'numeric', month: 'long' })} kaydını sil">${icon.trash}</button></li>`
              )
              .join('')}</ul>`
          : '<p class="card-sub">Henüz kilo kaydı yok. Düzenli tartımlar değişimi görmenizi kolaylaştırır.</p>'
      }
      <p class="fine">Kilo değişimlerini veterinerinizle değerlendirin.</p>
    </section>
    <section class="card" aria-labelledby="d-title">
      <h3 class="card-title" id="d-title">Verileriniz</h3>
      <p class="card-sub">Hesap yok, sunucu yok: bilgiler yalnızca bu tarayıcıda. Başka bir cihaza taşımak için yedek alın.</p>
      <div class="data-actions">
        <button class="pill pill--ivory" type="button" data-act="export" data-k="export">Yedeği indir (.json)</button>
        <label class="pill pill--ivory file-pill"><input type="file" accept="application/json,.json" id="import-file" data-k="import" />Yedeği yükle</label>
        <button class="pill pill--danger" type="button" data-act="clear-all" data-k="clear-all">Tüm verileri sil</button>
      </div>
      ${store.saveError ? `<p class="form-msg is-error">${esc(store.saveError)}</p>` : ''}
    </section>
  </div>`;
}

function viewWelcome() {
  return `
  <div class="welcome">
    <div class="welcome-copy">
      <h2 class="view-title" id="view-title">Onun günü, tek ekranda.</h2>
      <ul class="feature-list">
        <li><span class="f-ico">${icon.check}</span><div><strong>Günlük rutin</strong><p>Yemek, oyun, yürüyüş ve su; tek dokunuşla işaretleyin, haftalık ilerlemeyi görün.</p></div></li>
        <li><span class="f-ico">${icon.cal}</span><div><strong>Hatırlatıcılar</strong><p>Aşı, parazit ve bakım tarihleri; tekrarlayanlar kendiliğinden ilerler, takviminize aktarılır.</p></div></li>
        <li><span class="f-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16l-1.6 6.2a2.5 2.5 0 0 1-2.4 1.8H8a2.5 2.5 0 0 1-2.4-1.8L4 12Z"/></svg></span><div><strong>Öğün planı</strong><p>Günlük miktarı öğünlere ve saatlere bölün.</p></div></li>
        <li><span class="f-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="3"/><circle cx="9" cy="12" r="2.3"/></svg></span><div><strong>Pati kimlik kartı</strong><p>Telefonunuzla yazdırılabilir bir kayıp kartı.</p></div></li>
      </ul>
    </div>
    <form class="card welcome-form" id="welcome-form" novalidate>
      <h3 class="card-title">İlk dostunuzu ekleyin</h3>
      <div class="field"><label for="wl-name">Adı</label><input id="wl-name" name="name" type="text" maxlength="30" autocomplete="off" placeholder="Örn. Pamuk" data-k="wl-name" /></div>
      <fieldset class="field"><legend>Türü</legend>
        <div class="choice-row">
          <label class="choice"><input type="radio" name="species" value="kopek" checked /><span>Köpek</span></label>
          <label class="choice"><input type="radio" name="species" value="kedi" /><span>Kedi</span></label>
        </div>
      </fieldset>
      <p class="form-msg" id="wl-msg" role="status" aria-live="polite"></p>
      <button class="pill pill--mint pill--block" type="submit" data-k="wl-submit">Başlayalım</button>
      <button class="pill pill--ivory pill--block" type="button" data-act="demo" data-k="demo">Örnek verilerle dene</button>
      <p class="fine">Hesap gerekmez. Bilgiler yalnızca bu cihazda saklanır; istediğiniz an silebilirsiniz.</p>
    </form>
  </div>`;
}

/* ---------------- çizim ---------------- */
function render({ focusView = false } = {}) {
  const a = document.activeElement;
  const keep = a?.closest('#view, #pet-switch') ? (a.dataset.k ? `[data-k="${a.dataset.k}"]` : a.id ? `#${a.id}` : null) : null;
  const p = store.pet();
  renderPetSwitch();
  renderTabs();
  const v = $('#view');
  v.innerHTML = !p
    ? viewWelcome()
    : { bugun: viewToday, hatirlatici: viewReminders, ogun: viewMeals, kimlik: viewCard, dostlar: viewPets }[view](p);
  v.dataset.view = p ? view : 'welcome';
  if (keep) $(keep)?.focus({ preventScroll: true });
  else if (focusView) v.focus({ preventScroll: true });
  tickClock();
}
function tickClock() {
  clearInterval(clockTimer);
  const t = store.state.timer;
  const el = $('#walk-clock');
  if (!t || !el || t.petId !== store.state.activePetId) return;
  clockTimer = setInterval(() => {
    const e = $('#walk-clock');
    if (!e) return clearInterval(clockTimer);
    e.textContent = fmtClock(Date.now() - t.start);
  }, 1000);
}
let quiet = false;
store.subscribe(() => !quiet && render());

addEventListener('hashchange', () => {
  const h = location.hash.slice(1);
  if (!VIEWS.includes(h)) return;
  view = h;
  editingRoutine = false;
  render({ focusView: true });
  if (innerWidth < 900) $('#view').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
});

/* ---------------- olaylar ---------------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  if (!t) return;
  const p = store.pet();
  const d = t.dataset;
  if (d.pet) return store.setActive(d.pet);
  if (d.act === 'add-pet') return openPetForm(null, t);
  if (d.editPet) return openPetForm(d.editPet, t);
  if (d.delPet) {
    const x = store.pet(d.delPet);
    return confirmAction(`${x.name} ve ona ait rutin, yürüyüş, kilo ve hatırlatıcı kayıtları silinecek.`, 'Sil', () => {
      store.removePet(x.id);
      toast(`${x.name} silindi`);
    }, t);
  }
  if (!p) {
    if (d.act === 'demo') {
      seedDemo();
      toast('Örnek veriler yüklendi');
    }
    return;
  }
  switch (d.act) {
    case 'edit-routine':
      editingRoutine = !editingRoutine;
      render();
      if (editingRoutine) $('#new-item')?.focus();
      return;
    case 'start-walk':
      store.startWalk(p.id);
      toast('Sayaç başladı; sayfa kapansa da süre işlemeye devam eder');
      return;
    case 'stop-walk': {
      const min = store.stopWalk();
      toast(`${min} dakikalık yürüyüş kaydedildi`);
      return;
    }
    case 'cancel-walk':
      store.cancelWalk();
      return;
    case 'ics-all': {
      const items = store.state.reminders.map((r) => ({ ...r, petName: store.pet(r.petId)?.name }));
      download('pati-paneli-hatirlaticilar.ics', buildICS(items), 'text/calendar');
      toast('Takvim dosyası indirildi; açtığınızda takviminize eklenir');
      return;
    }
    case 'meal-clear':
      store.updatePet(p.id, { meal: null });
      toast('Öğün planı kaldırıldı');
      return;
    case 'print':
      document.body.classList.add('print-card');
      print();
      setTimeout(() => document.body.classList.remove('print-card'), 400);
      return;
    case 'export':
      download(`pati-paneli-yedek-${dayKey()}.json`, store.exportBackup(), 'application/json');
      toast('Yedek indirildi');
      return;
    case 'clear-all':
      return confirmAction('Bu cihazdaki bütün Pati Paneli verileri silinecek. Önce yedek almak isteyebilirsiniz.', 'Hepsini sil', () => {
        view = 'bugun';
        history.replaceState(null, '', location.pathname);
        store.clearAll();
        toast('Tüm veriler silindi');
      }, t);
  }
  if (d.removeItem) return store.removeRoutineItem(p.id, d.removeItem);
  if (d.removeWalk) return store.removeWalk(p.id, dayKey(), Number(d.removeWalk));
  if (d.doneRem) {
    const r = store.state.reminders.find((x) => x.id === d.doneRem);
    const title = r.title;
    const next = store.completeReminder(d.doneRem);
    toast(next ? `${title}: sonraki tarih ${parseDay(next).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}` : `${title} tamamlandı`);
    return;
  }
  if (d.ics) {
    const r = store.state.reminders.find((x) => x.id === d.ics);
    download(`${r.title.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.ics`, buildICS([{ ...r, petName: store.pet(r.petId)?.name }]), 'text/calendar');
    toast('Takvim dosyası indirildi');
    return;
  }
  if (d.delRem) {
    const r = store.state.reminders.find((x) => x.id === d.delRem);
    return confirmAction(`“${r.title}” hatırlatıcısı silinecek.`, 'Sil', () => store.removeReminder(r.id), t);
  }
  if (d.delW) return store.removeWeight(p.id, d.delW);
});

document.addEventListener('change', (e) => {
  const t = e.target;
  const p = store.pet();
  if (t.dataset.done && p) {
    store.toggleDone(p.id, dayKey(), t.dataset.done);
    return;
  }
  if (t.id === 'import-file' && t.files?.[0]) {
    const file = t.files[0];
    file.text().then((txt) => {
      t.value = '';
      try {
        validateBackup(JSON.parse(txt)); // onaydan önce doğrula
      } catch (err) {
        toast(err instanceof SyntaxError ? 'Dosya okunamadı; geçerli bir yedek seçin.' : err.message);
        return;
      }
      const doImport = () => {
        store.importBackup(txt);
        toast('Yedek yüklendi');
      };
      if (store.state.pets.length) confirmAction('Yedek yüklenince bu cihazdaki mevcut panel verilerinin yerini alır.', 'Yükle', doImport, t);
      else doImport();
    });
  }
  if (t.closest('#card-form')) saveCard();
});

document.addEventListener('input', (e) => {
  const f = e.target.closest('#meal-form');
  if (f) {
    const r = mealPlan(Object.fromEntries(new FormData(f)));
    $('#meal-out').innerHTML = f.daily.value ? mealResultHTML(r) : '<p class="card-sub">Günlük miktarı yazdığınızda öğünler burada görünür.</p>';
  }
  if (e.target.closest('#card-form')) saveCardSoon();
});

let cardT = 0;
const saveCardSoon = () => {
  clearTimeout(cardT);
  cardT = setTimeout(saveCard, 350);
};
function saveCard() {
  const f = $('#card-form');
  const p = store.pet();
  if (!f || !p) return;
  clearTimeout(cardT);
  const fd = new FormData(f);
  // yazarken formu yeniden çizmeden yalnızca kart önizlemesini güncelle
  quiet = true;
  store.updatePet(p.id, {
    card: { owner: (fd.get('owner') || '').trim(), phone: (fd.get('phone') || '').trim(), note: (fd.get('note') || '').trim(), showPhoto: p.photo ? fd.get('showPhoto') === 'on' : true },
  });
  quiet = false;
  $('#id-card').outerHTML = cardHTML(store.pet());
}

document.addEventListener('submit', (e) => {
  const f = e.target;
  const p = store.pet();
  if (f.id === 'pet-form') return; // ayrı işleniyor
  e.preventDefault();
  if (f.id === 'welcome-form') {
    const name = f.name.value.trim();
    if (!name) {
      $('#wl-msg').textContent = 'Lütfen dostunuzun adını yazın.';
      $('#wl-msg').className = 'form-msg is-error';
      f.name.focus();
      return;
    }
    view = 'bugun';
    history.replaceState(null, '', '#bugun');
    store.addPet({ name, species: new FormData(f).get('species') });
    toast(`${name} eklendi. Hoş geldiniz!`);
    $('#view').focus({ preventScroll: true });
    return;
  }
  if (!p) return;
  if (f.id === 'add-item-form') {
    const v = $('#new-item').value.trim();
    if (!v) return $('#new-item').focus();
    store.addRoutineItem(p.id, v);
    $('#new-item')?.focus();
    return;
  }
  if (f.id === 'rem-form') {
    const fd = new FormData(f);
    const date = fd.get('date');
    if (!parseDay(date)) {
      $('#rf-msg').textContent = 'Lütfen geçerli bir tarih seçin.';
      $('#rf-msg').className = 'form-msg is-error';
      return;
    }
    const title = (fd.get('title') || '').trim() || fd.get('type');
    store.addReminder({ petId: fd.get('pet') || p.id, title, date, repeat: fd.get('repeat') });
    toast(`“${title}” eklendi · ${relativeDay(date)}`);
    $('#rf-title')?.focus();
    return;
  }
  if (f.id === 'meal-form') {
    const data = Object.fromEntries(new FormData(f));
    const r = mealPlan(data);
    if (!r.ok) {
      $('#meal-out').innerHTML = mealResultHTML(r);
      f.daily.focus();
      return;
    }
    store.updatePet(p.id, { meal: { daily: r.total, count: Number(data.count), first: data.first, last: data.last } });
    toast('Öğün planı kaydedildi; öğünler Bugün listesinde');
    return;
  }
  if (f.id === 'weight-form') {
    const fd = new FormData(f);
    const kg = Math.round(parseFloat(String(fd.get('kg')).replace(',', '.')) * 10) / 10;
    const date = fd.get('date');
    const msg = $('#wf-msg');
    if (!(kg > 0 && kg <= 120) || !parseDay(date) || date > dayKey()) {
      msg.textContent = 'Lütfen 0,1–120 kg arası bir değer ve bugünden ileri olmayan bir tarih girin.';
      msg.className = 'form-msg is-error';
      f.kg.focus();
      return;
    }
    store.addWeight(p.id, date, kg);
    toast(`${String(kg).replace('.', ',')} kg kaydedildi`);
    $('#wf-kg')?.focus();
  }
});

/* ---------------- dost formu ---------------- */
const petDlg = $('#pet-dialog');
const petForm = $('#pet-form');
let editingPetId = null;
let pendingPhoto = '';
function setPreview(photo, name = '', species = 'kopek') {
  pendingPhoto = photo;
  $('#pf-preview').innerHTML = photo ? `<img src="${esc(photo)}" alt="" />` : esc((name || '?').charAt(0).toLocaleUpperCase('tr-TR'));
  $('#pf-preview').className = `avatar avatar--lg ${photo ? '' : `avatar--${species}`}`;
  $('#pf-photo-clear').hidden = !photo;
}
function openPetForm(id, trigger) {
  editingPetId = id;
  const p = id ? store.pet(id) : null;
  $('#pet-dlg-title').textContent = p ? `${p.name} · düzenle` : 'Dost ekle';
  petForm.reset();
  petForm.name.value = p?.name || '';
  petForm.birth.value = p?.birth || '';
  petForm.birth.max = dayKey();
  $$('input[name=species]', petForm).forEach((r) => (r.checked = r.value === (p?.species || 'kopek')));
  $$('input[name=species]', petForm).forEach((r) => (r.disabled = !!p)); // tür değişirse rutin anlamını yitirir
  setPreview(p?.photo || '', p?.name, p?.species);
  $('#pf-msg').textContent = '';
  openDialog(petDlg, trigger);
  petForm.name.focus();
}
$('#pf-photo').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    setPreview(await shrinkPhoto(file));
  } catch {
    $('#pf-msg').textContent = 'Bu fotoğraf açılamadı; başka bir dosya deneyin.';
    $('#pf-msg').className = 'form-msg is-error';
  }
});
$('#pf-photo-clear').addEventListener('click', () => {
  setPreview('', petForm.name.value, new FormData(petForm).get('species') || 'kopek');
  $('#pf-photo').value = '';
  $('#pf-photo').closest('label').focus?.();
});
petForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = petForm.name.value.trim();
  const birth = petForm.birth.value;
  if (!name) {
    $('#pf-msg').textContent = 'Lütfen bir ad yazın.';
    $('#pf-msg').className = 'form-msg is-error';
    petForm.name.focus();
    return;
  }
  if (birth && (!parseDay(birth) || birth > dayKey())) {
    $('#pf-msg').textContent = 'Doğum tarihi bugünden ileri olamaz.';
    $('#pf-msg').className = 'form-msg is-error';
    petForm.birth.focus();
    return;
  }
  if (editingPetId) {
    store.updatePet(editingPetId, { name, birth, photo: pendingPhoto });
    toast(`${name} güncellendi`);
  } else {
    store.addPet({ name, species: new FormData(petForm).get('species'), birth, photo: pendingPhoto });
    toast(`${name} eklendi`);
  }
  petDlg._returnTo = null;
  closeDialog(petDlg);
});
// Fotoğrafı 320px kare, ~25 KB JPEG'e küçültür (yalnızca cihazda saklanır)
function shrinkPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(img.naturalWidth, img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = c.height = 320;
      c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 320, 320);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('img'));
    };
    img.src = url;
  });
}

/* ---------------- örnek veriler ---------------- */
function seedDemo() {
  const today = dayKey();
  quiet = true; // ara durumları çizme
  const p = store.addPet({ name: 'Fındık', species: 'kopek', birth: addDays(today, -365 * 3 - 40), demo: true });
  quiet = false;
  const s = store.state;
  [[-150, 11.6], [-90, 12.1], [-45, 12.4], [-10, 12.3]].forEach(([d, kg]) => p.weights.push({ date: addDays(today, d), kg }));
  s.logs[p.id] = {};
  for (let i = 6; i >= 1; i--) {
    const k = addDays(today, -i);
    const ids = p.routine.map((r) => r.id).filter((_, j) => i <= 3 || j % 2 === 0 || i === 5);
    const t0 = parseDay(k).getTime() + 8 * 3600000;
    const min = [25, 35, 18, 40, 30, 22][i - 1];
    s.logs[p.id][k] = { done: ids, walks: [{ start: t0, end: t0 + min * 60000, min }] };
  }
  s.logs[p.id][today] = { done: p.routine.slice(0, 2).map((r) => r.id), walks: [] };
  s.reminders.push(
    { id: `rem-demo-1`, petId: p.id, title: 'İç parazit uygulaması', date: addDays(today, 5), repeat: 'quarter', history: [] },
    { id: `rem-demo-2`, petId: p.id, title: 'Karma aşı', date: addDays(today, 38), repeat: 'year', history: [] },
    { id: `rem-demo-3`, petId: p.id, title: 'Tırnak kesimi', date: addDays(today, -2), repeat: 'month', history: [] }
  );
  p.card = { owner: '', phone: '', note: '', showPhoto: true };
  view = 'bugun';
  history.replaceState(null, '', '#bugun');
  store.updatePet(p.id, {}); // kaydet + çiz
  $('#view').focus({ preventScroll: true });
}

/* ---------------- uygulama olarak yükleme (PWA) ---------------- */
const installBtn = $('#install-btn');
let deferred = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (!standalone) installBtn.hidden = false;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e;
  installBtn.hidden = false;
});
installBtn.addEventListener('click', async () => {
  if (deferred) {
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null;
    if (outcome === 'accepted') installBtn.hidden = true;
  } else openDialog($('#install-dialog'), installBtn);
});
addEventListener('appinstalled', () => {
  installBtn.hidden = true;
  toast('Pati Paneli yüklendi');
});
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

/* ---------------- başlık ---------------- */
const header = $('#site-header');
addEventListener('scroll', () => header.classList.toggle('is-scrolled', scrollY > 8), { passive: true });

render();
