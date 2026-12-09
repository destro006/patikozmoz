/**
 * Hafif hareket katmanı — tek requestAnimationFrame zamanlayıcısı.
 *
 * İç içe sarmalayıcılar sayesinde her dönüşümün tek sahibi vardır:
 *   .scroll-y   → kaydırma ilerlemesi (--sy)
 *   .pointer-xy → imleç derinliği (--px/--py)
 *   .enter / .drift → yalnızca CSS animasyonu
 *   .product-shell → kart eğimi (--rx/--ry/--lift)
 * Hareket azaltma tercihinde hiçbir değişken yazılmaz; bütün katmanlar son hâlinde durur.
 */
export function setupMotion({ reduceMotion, finePointer }) {
  const root = document.documentElement;
  const hero = document.getElementById('top');
  const scene = document.getElementById('hero-scene');
  const back = scene?.querySelector('[data-scroll="back"]');
  const front = scene?.querySelector('[data-scroll="front"]');
  const footerWave = document.querySelector('[data-scroll="footer"]');
  const pointerLayers = scene ? [...scene.querySelectorAll('[data-pointer]')].map((el) => ({ el, f: Number(el.dataset.pointer) || 1 })) : [];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let frame = 0;
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let heroVisible = true;
  const off = () => reduceMotion.matches;

  function update() {
    frame = 0;
    if (off() || document.hidden) return;
    // imleç derinliği (yumuşatılmış)
    x += (tx - x) * 0.14;
    y += (ty - y) * 0.14;
    if (heroVisible) {
      pointerLayers.forEach(({ el, f }) => {
        el.style.setProperty('--px', `${(x * f).toFixed(2)}px`);
        el.style.setProperty('--py', `${(y * f).toFixed(2)}px`);
      });
      // hero kaydırma ilerlemesi: arka şerit en çok 20px aşağı, ön şerit 12px yukarı
      const r = hero.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height), 0, 1);
      back?.style.setProperty('--sy', `${(p * 20).toFixed(2)}px`);
      front?.style.setProperty('--sy', `${(-p * 12).toFixed(2)}px`);
    }
    if (footerWave) {
      const fr = footerWave.getBoundingClientRect();
      if (fr.top < innerHeight && fr.bottom > 0) {
        const p = clamp((innerHeight - fr.top) / (innerHeight + fr.height), 0, 1);
        footerWave.style.setProperty('--sy', `${((0.5 - p) * 16).toFixed(2)}px`);
      }
    }
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function reset() {
    tx = ty = x = y = 0;
    [...pointerLayers.map((l) => l.el), back, front, footerWave].forEach((el) => {
      if (!el) return;
      ['--px', '--py', '--sy'].forEach((v) => el.style.removeProperty(v));
    });
    schedule();
  }

  // hero imleç derinliği: yatayda ±7px, dikeyde ±4px (arka şerit daha az)
  scene?.addEventListener('pointermove', (e) => {
    if (!finePointer.matches || off()) return;
    const r = scene.getBoundingClientRect();
    tx = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5) * 14;
    ty = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5) * 8;
    schedule();
  });
  scene?.addEventListener('pointerleave', () => {
    tx = ty = 0;
    schedule();
  });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  reduceMotion.addEventListener?.('change', reset);
  finePointer.addEventListener?.('change', reset);

  // görünmeyen sahnede ve gizli sekmede süs döngüleri durur
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('page-hidden', document.hidden);
    schedule();
  });
  if (scene && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      heroVisible = en.isIntersecting;
      scene.dataset.active = String(heroVisible);
      schedule();
    }).observe(scene);
  }

  // kart eğimi: en çok ~2°, 4px kalkış — tıklama alanı li üzerinde sabit kalır
  document.querySelectorAll('.product').forEach((card) => {
    const shell = card.querySelector('.product-shell');
    let raf = 0;
    card.addEventListener('pointermove', (e) => {
      if (!finePointer.matches || off()) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add('is-tilting');
        shell.style.setProperty('--ry', `${(px * 4).toFixed(2)}deg`);
        shell.style.setProperty('--rx', `${(-py * 3).toFixed(2)}deg`);
        shell.style.setProperty('--lift', '-4px');
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      card.classList.remove('is-tilting');
      ['--rx', '--ry', '--lift'].forEach((v) => shell.style.removeProperty(v));
    });
  });

  // kapsül düğmelerde imleci izleyen hafif parıltı
  document.addEventListener(
    'pointermove',
    (e) => {
      if (!finePointer.matches || off()) return;
      const pill = e.target.closest?.('.pill');
      if (!pill) return;
      const r = pill.getBoundingClientRect();
      pill.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      pill.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    },
    { passive: true }
  );

  schedule();
  return { refresh: schedule };
}

/**
 * Ekranın altındaki öğeleri girişte kısa bir yerleşmeyle gösterir.
 * Yalnızca başlangıçta görünüm alanının altında kalanlar gizlenir; içerik asla kalıcı olarak görünmez kalmaz.
 */
export function setupReveal({ reduceMotion, selector }) {
  if (reduceMotion.matches || !('IntersectionObserver' in window)) return { showAll() {} };
  const els = [...document.querySelectorAll(selector)];
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      }),
    { rootMargin: '0px 0px -6% 0px' }
  );
  const vh = innerHeight;
  els.forEach((el) => {
    if (el.getBoundingClientRect().top > vh) {
      el.classList.add('reveal');
      io.observe(el);
    }
  });
  // güvenlik: bağlantıyla doğrudan inildiğinde de görünür olsun
  const showAll = () => els.forEach((el) => el.classList.add('is-in'));
  addEventListener('hashchange', () => setTimeout(showAll, 700));
  return { showAll };
}
