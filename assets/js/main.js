// Websign · Seitenlogik: Inhalte aus config.js, Reveal, Navigation, Modals, Galerien, Szenen-Text.
// 3D, Glas, Konfigurator und die Bausteine motion/count/media werden nachgeladen, damit der erste Aufbau schlank bleibt.
import { config, REQUIRED_LEGAL } from './config.js';
import { docTop, onLayout } from './geom.js';

window.__wsReady = true;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Entwicklungsmodus: nur lokal und nur mit ?dev. Dann bleiben alle offenen Stellen als orange Platzhalter sichtbar.
const local = /^(localhost|127\.0\.0\.1|\[::1\])?$|\.(localhost|test)$/.test(location.hostname);
const dev = local && new URLSearchParams(location.search).has('dev');
document.documentElement.classList.toggle('dev', dev);

// Ein Wert gilt als vorhanden, wenn er nicht leer ist. Listen brauchen einen Eintrag, Gruppen mindestens einen gefüllten Wert.
const present = (v) => v != null && v !== '' && v !== false && (Array.isArray(v) ? v.length > 0 : typeof v === 'object' ? Object.values(v).some(present) : true);
const get = (path) => {
  path = path.replace(/^config\./, '');
  if (path === 'legal.complete') return REQUIRED_LEGAL.every((p) => present(get(p)));
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), config);
};
// Mehrere Pfade (Leerzeichen) müssen alle erfüllt sein; „a|b“ heißt: einer von beiden reicht.
const has = (paths) => paths.trim().split(/[\s,]+/).every((p) => p.split('|').some((q) => present(get(q))));

// Messpunkt für spätere, einwilligungsbasierte Analyse: Es wird nichts gesendet, nur ein Ereignis ausgelöst.
export function track(name, detail = {}) {
  document.dispatchEvent(new CustomEvent('ws:track', { detail: { name, ...detail } }));
}

// ---------- data-requires: Was keine Daten hat, bleibt unsichtbar ----------
// data-requires="contact.email"       sichtbar, sobald alle genannten Werte in config.js stehen (CSS versteckt es bis dahin)
// data-requires="form.endpoint|contact.email"   sichtbar, sobald einer der beiden Werte steht
// data-requires-not="pricing.types"   Ausweichtext: sichtbar, solange einer der Werte fehlt
function applyRequires() {
  $$('[data-requires]').forEach((el) => {
    if (dev || has(el.dataset.requires)) el.setAttribute('data-ok', '');
    else el.hidden = true;
  });
  $$('[data-requires-not]').forEach((el) => { if (!dev && has(el.dataset.requiresNot)) el.hidden = true; });
}

// ---------- Inhalte aus config.js einsetzen ----------
function fillConfig() {
  $$('[data-config], [data-text]').forEach((el) => {
    const v = get(el.dataset.config || el.dataset.text);
    if (present(v) && typeof v !== 'object') el.textContent = v;
  });
  const c = config.contact;
  $$('[data-email-link]').forEach((a) => { if (c.email) a.href = `mailto:${c.email}`; else a.removeAttribute('href'); });
  $$('[data-tel-link]').forEach((a) => { if (c.phone) a.href = `tel:${c.phone.replace(/[^+\d]/g, '')}`; else a.removeAttribute('href'); });
  $$('[data-href]').forEach((a) => { const v = get(a.dataset.href); if (present(v)) a.href = v; else a.removeAttribute('href'); });

  // Strukturierte Daten: Kontakt nur ergänzen, wenn er in config.js steht
  const ld = $('script[data-ld]');
  if (ld) {
    try {
      const d = JSON.parse(ld.textContent);
      if (c.email) d.email = c.email;
      if (c.phone) d.telephone = c.phone;
      const m = /^(\d{5})\s+(.+)$/.exec(config.legal.city || '');
      if (config.legal.street && m) d.address = { '@type': 'PostalAddress', streetAddress: config.legal.street, postalCode: m[1], addressLocality: m[2], addressCountry: 'DE' };
      ld.textContent = JSON.stringify(d);
    } catch (err) { /* unverändert lassen */ }
  }

}

// ---------- Hero: Beim Scrollen rückt das Glas-Logo nach oben, der Claim erscheint ----------
// Der Hero ist höher als der Bildschirm, .hero__pin bleibt stehen. --hp-move schiebt und verkleinert das Logo,
// --t lässt den Claim Zeile für Zeile aus der Unschärfe erscheinen. Ohne JS oder bei reduzierter Bewegung
// bleibt alles statisch: Der Claim steht dann zwischen Logo und Button.
function initHeroScroll() {
  const hero = $('[data-hero-scroll]');
  if (!hero || reduced) return;
  const pin = $('.hero__pin', hero), anchor = $('[data-glass-anchor]', hero), stage = $('[data-glass-hero]', hero);
  const claim = $('[data-hero-claim]', hero), cta = $('.hero__content', hero), nav = $('[data-nav]');
  if (!pin || !anchor || !stage || !claim || !cta) return;

  hero.classList.add('hero--scroll');

  const ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const GROW = 1.12;   // die Glaskachel wächst beim Halten um bis zu 12 %
  let run = 1;
  // Endlage: Kachel und Claim als Gruppe mittig zwischen Navigation und Button
  const layout = () => {
    const cs = getComputedStyle(anchor);
    const padT = parseFloat(cs.paddingTop) || 0, padB = parseFloat(cs.paddingBottom) || 0;
    const room = anchor.offsetHeight - padT - padB;
    const max = parseFloat(cs.getPropertyValue('--glass-max')) || 520;
    const tile = parseFloat(anchor.style.getPropertyValue('--glass-tile')) || Math.min(room, anchor.offsetWidth * 0.88, max) / GROW;
    const cy0 = anchor.offsetTop + padT + room / 2;
    const top = (nav ? nav.offsetHeight : 48) + 16, bottom = cta.offsetTop - 28;
    const gap = 20, ch = claim.offsetHeight;
    const tile1 = Math.min(tile, Math.max(100, (bottom - top - gap - ch) / GROW));
    const gTop = top + Math.max(0, (bottom - top - (tile1 * GROW + gap + ch)) / 2);
    const cy1 = gTop + (tile1 * GROW) / 2;
    hero.style.setProperty('--glass-dy', `${(cy1 - cy0).toFixed(1)}px`);
    hero.style.setProperty('--glass-s', (tile1 / tile).toFixed(4));
    stage.style.setProperty('--glass-oy', `${cy0.toFixed(1)}px`);
    anchor.style.setProperty('--glass-oy', `${(cy0 - anchor.offsetTop).toFixed(1)}px`);
    claim.style.setProperty('--claim-top', `${(gTop + tile1 * GROW + gap).toFixed(1)}px`);
    run = Math.max(1, hero.offsetHeight - pin.offsetHeight);
  };
  // Schriftzug und Button gleiten dem Scrollen gedämpft hinterher (wie Wasser), statt es 1:1 mitzumachen
  let tw = 0, tb = 0, cw = 0, cb = 0, gliding = false;
  const glide = () => {
    cw += (tw - cw) * 0.075; cb += (tb - cb) * 0.06;
    if (Math.abs(tw - cw) < 0.0005) cw = tw;
    if (Math.abs(tb - cb) < 0.0005) cb = tb;
    hero.style.setProperty('--wm', (1 - Math.pow(1 - cw, 3)).toFixed(4));   // sanft auslaufend
    hero.style.setProperty('--bt', (1 - Math.pow(1 - cb, 3)).toFixed(4));
    // Am Ziel den (dann wirkungslosen) Weichzeichner abschalten, siehe site.css (.is-wm-done, .is-bt-done)
    const wmDone = cw >= 1, btDone = cb >= 1;
    if (wmDone !== hero.classList.contains('is-wm-done')) hero.classList.toggle('is-wm-done', wmDone);
    if (btDone !== hero.classList.contains('is-bt-done')) hero.classList.toggle('is-bt-done', btDone);
    if (cw !== tw || cb !== tb) requestAnimationFrame(glide); else gliding = false;
  };
  let ticking = false, heroTop = 0, lastP = -1;
  onLayout(() => { heroTop = docTop(hero); lastP = -1; });   // gemessen statt bei jedem Bild erfragt (geom.js)
  const update = () => {
    ticking = false;
    const p = clamp((window.scrollY - heroTop) / run, 0, 1);
    if (p === lastP) return;   // ganz oben und weit unten ändert sich nichts: keine Stilarbeit
    lastP = p;
    hero.style.setProperty('--hp-move', ease(0, 0.5, p).toFixed(4));
    tw = Math.max(tw, ease(0.0, 0.75, p)); tb = Math.max(tb, ease(0.3, 0.85, p));   // einmal eingeblendet, bleiben Schriftzug und Button auch beim Hochscrollen stehen
      // Ziele; die Werte laufen ihnen gedämpft nach (glide)
    if (!gliding) { gliding = true; requestAnimationFrame(glide); }
    const t = clamp((p - 0.3) / 0.62, 0, 1);
    claim.style.setProperty('--t', t.toFixed(4));   // erst wenn das Logo Platz gemacht hat
    if (t > 0.97 !== claim.classList.contains('is-shown')) claim.classList.toggle('is-shown', t > 0.97);   // Lichtstreifen (site.css)
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  const relayout = () => { layout(); onScroll(); };
  layout(); update();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', relayout);
  hero.addEventListener('ws:glass-measure', relayout);   // glass-reveal.js hat die Kachelgröße neu bestimmt
  if (document.fonts) document.fonts.ready.then(relayout);
}

// ---------- Reveal: ein Standard für alle Sektionen ----------
function initReveal() {
  const groups = $$('[data-reveal]');
  groups.forEach((g) => $$('[data-reveal-item]', g).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 6))));
  if (reduced || !('IntersectionObserver' in window)) { groups.forEach((g) => g.classList.add('is-revealed')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add('is-revealed');
      io.unobserve(en.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  groups.forEach((g) => io.observe(g));
}

// ---------- Text-Fokus: Schrift erscheint aus der Unschärfe (Blur-In) ----------
// Die Typo-Rolle bestimmt die Art: große Headlines Zeichen für Zeichen, Karten-Titel und Intros Wort für Wort,
// Eyebrows ziehen sich zur Mitte zusammen, Zahlen springen aus der Tiefe. Gestartet wird, wo das Element steht:
// in Reveal-Gruppen mit dem Reveal, in der Leistungs-Szene bei jedem Beat neu, in Modals beim Öffnen, im Hero
// mit dem Scrollen (--t). Screenreader lesen den Originaltext (sr-only), die Einzelteile sind aria-hidden.
// Bei reduzierter Bewegung und ohne JavaScript bleibt der Text unverändert.
const FX = [
  ['.stat__value, .step-card__num', 'c', 'pop'],
  ['.t-hero, .t-eyebrow-l, .t-statement, .t-headline-xl, .t-section, .t-headline-l', 'c', 'focus'],
  ['.t-eyebrow, .modal__eyebrow, .fcard__label, .audience__card .t-body-s', 'c', 'gather'],
  ['.t-card, .t-headline-s, .hero__claim .t-subhead, .lockup .t-subhead', 'w', 'rise'],
  ['.t-intro', 'w', 'soft'],
];
const BLUE = '.t-grad, .hero__claim .t-subhead';   // blaue Texte bekommen zusätzlich den Lichtstreifen
function initTextFx() {
  if (reduced) return;
  const grads = [];
  const io = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('fx-on'); io.unobserve(en.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  const span = (cls, text) => { const s = document.createElement('span'); s.className = cls; if (text != null) s.textContent = text; return s; };

  for (const [sel, mode, style] of FX) {
    for (const el of $$(sel)) {
      if (el.classList.contains('fx') || !el.closest('[data-section], dialog.modal') || el.closest('.sr-only, .menu, .summary, .folders')) continue;
      const units = [];
      const walk = (node) => {
        for (const child of [...node.childNodes]) {
          if (child.nodeType === 1) { if (!child.matches('sup, .sr-only, [hidden]')) walk(child); continue; }
          if (child.nodeType !== 3 || !child.data.trim()) continue;
          const vis = span('fx-line');
          vis.setAttribute('aria-hidden', 'true');
          for (const part of child.data.split(/([ \t\r\n]+)/)) {     // geschütztes Leerzeichen bleibt im Wort
            if (!part) continue;
            if (!part.trim()) { vis.append(' '); continue; }
            // Nach Bindestrichen darf die Zeile umbrechen („Website-|Upgrade“): Jedes Wort ist ein ungeteilter Block,
            // lange Komposita ragten auf dem Handy sonst über den Rand, und die ganze Seite wurde breiter als der Bildschirm.
            for (const piece of part.split(/(?<=-)(?=.)/)) {
              if (mode === 'w') { const w = span('fx-w fx-c', piece); units.push(w); vis.append(w); continue; }
              const w = span('fx-w');
              for (const ch of piece) { const c = span('fx-c', ch); units.push(c); w.append(c); }
              vis.append(w);
            }
          }
          child.replaceWith(span('sr-only', child.data), vis);
        }
      };
      walk(el);
      const n = units.length;
      if (!n) continue;
      units.forEach((u, i) => { u.style.setProperty('--ci', i); if (style === 'gather') u.style.setProperty('--fx-o', (i - (n - 1) / 2).toFixed(1)); });
      const spread = mode === 'w' ? (style === 'soft' ? 400 : 280) : 400;   // so lange braucht die ganze Zeile höchstens
      el.style.setProperty('--fx-step', `${Math.min(mode === 'w' ? 40 : 25, spread / n).toFixed(1)}ms`);
      el.style.setProperty('--fx-sstep', Math.min(0.022, 0.26 / n).toFixed(4));
      el.style.setProperty('--fx-n', n);
      el.classList.add('fx', `fx--${style}`);
      if (el.matches(BLUE)) { el.classList.add('fx--shine'); grads.push(el); }
      if (!el.closest('[data-reveal]')) { if (io) io.observe(el); else el.classList.add('fx-on'); }
    }
  }

  // Blaue Texte: Jedes Zeichen bekommt Farbe und Lichtstreifen der ganzen Zeile, verschoben um seine eigene Lage
  if (!grads.length) return;
  const paint = () => grads.forEach((el) => {
    el.style.setProperty('--fx-gw', `${el.offsetWidth}px`);
    el.style.setProperty('--fx-gh', `${el.offsetHeight}px`);
    $$('.fx-c', el).forEach((c) => { c.style.setProperty('--fx-x', `${-c.offsetLeft}px`); c.style.setProperty('--fx-by', `${-c.offsetTop}px`); });
  });
  paint();
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(paint); grads.forEach((el) => ro.observe(el)); }
  if (document.fonts) document.fonts.ready.then(paint);
}

// ---------- Endlos-Animationen nur laufen lassen, solange man sie sieht ----------
// Der Lichtstreifen und Farbfluss der blauen Überschriften animieren registrierte Variablen (--sweep, --flow) auf der
// Überschrift. Das ist Hauptthread-Arbeit: Jedes Bild müssen alle Zeichen-Spans neu berechnet werden, und zwar für alle
// neun Überschriften gleichzeitig, auch wenn keine im Bild ist. Außerhalb des Bildes werden sie deshalb angehalten
// (animation-play-state: paused, siehe .is-offscreen in site.css) und laufen an derselben Stelle weiter, wenn sie zurückkommen.
function initPauseOffscreen() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) en.target.classList.toggle('is-offscreen', !en.isIntersecting);
  }, { rootMargin: '120px 0px' });
  $$('.fx--shine, .link--glitter .glitter__t').forEach((el) => io.observe(el));
}

// ---------- Sichtbarkeit je Sektion melden ----------
function initSectionTracking() {
  if (!('IntersectionObserver' in window)) return;
  // „Gesehen“ heißt: 30 % der Sektion sind im Bild, bei hohen Sektionen (Szenen, Video: mehrere Bildschirme) 30 % des Bildschirms.
  // Ein fester Schwellwert von 0,3 würde bei Sektionen über etwa 3,3 Bildschirmen nie erreicht und ihr Ereignis nie auslösen.
  const steps = Array.from({ length: 51 }, (_, i) => i / 50);
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const base = Math.min(en.boundingClientRect.height, (en.rootBounds && en.rootBounds.height) || window.innerHeight);
      if (base > 0 && en.intersectionRect.height / base >= 0.29) { track('section-view', { section: en.target.dataset.section }); io.unobserve(en.target); }
    }
  }, { threshold: steps });
  $$('[data-section]').forEach((s) => io.observe(s));
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-track]');
    if (el) track('click', { id: el.dataset.track });
  });
}

// ---------- Navigation: Farbe folgt der Sektion, Scrollspy, Menü ----------
function initNav() {
  const nav = $('[data-nav]');
  if (!nav) return;
  const themed = $$('main [data-theme], footer[data-theme]').filter((el) => el.matches('section, footer'));
  const links = $$('[data-scrollspy] a');
  const targets = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  let ticking = false, probe = 24, shown = undefined;
  // Lage der Abschnitte im Dokument, einmal gemessen (geom.js): Beim Scrollen gibt es keine Layout-Abfrage mehr
  const box = (el) => ({ el, top: 0, bottom: 0 });
  const themedBoxes = themed.map(box), targetBoxes = targets.map(box);
  onLayout(() => {
    probe = nav.offsetHeight / 2;
    for (const b of themedBoxes.concat(targetBoxes)) { b.top = docTop(b.el); b.bottom = b.top + b.el.offsetHeight; }
    onScroll();
  });
  function update() {
    ticking = false;
    const y = window.scrollY;
    let theme = 'dark';
    for (const b of themedBoxes) { if (b.top - y <= probe && b.bottom - y > probe) { theme = b.el.dataset.theme; break; } }
    if (nav.dataset.theme !== theme) nav.dataset.theme = theme;
    const line = window.innerHeight * 0.4;
    let current = null;
    for (const b of targetBoxes) { if (b.top - y <= line && b.bottom - y > line) current = b.el; }
    if (current === shown) return;   // aria-current nur bei Wechsel anfassen: Attribute ändern heißt Stile neu berechnen
    shown = current;
    links.forEach((a) => {
      const on = current && a.getAttribute('href') === `#${current.id}`;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  update();

  const menu = $('[data-menu]');
  const openBtn = $('[data-menu-open]');
  if (menu && openBtn && menu.showModal) {
    openBtn.addEventListener('click', () => menu.showModal());
    $('[data-menu-close]', menu).addEventListener('click', () => menu.close());
    $$('a', menu).forEach((a) => a.addEventListener('click', () => menu.close()));
  }
}

// ---------- Modals (natives dialog: Fokusfalle, Esc, Rückfokus) ----------
function initModals() {
  $$('[data-modal-open]').forEach((btn) => {
    const dlg = document.getElementById(btn.dataset.modalOpen);
    if (!dlg || !dlg.showModal) return;
    btn.addEventListener('click', () => { dlg.showModal(); track('modal-open', { id: dlg.id }); });
  });
  $$('dialog.modal').forEach((dlg) => {
    $$('[data-modal-close]', dlg).forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  });
}

// ---------- Scroll-Galerien: Pfeile für die Maus, Tastatur über die Liste ----------
function initGalleries() {
  $$('[data-gallery]').forEach((wrap) => {
    const list = $('.gallery', wrap);
    const prev = $('[data-gallery-prev]', wrap), next = $('[data-gallery-next]', wrap);
    if (!list || !prev || !next) return;
    const stepSize = () => { const first = list.firstElementChild; return first ? first.getBoundingClientRect().width + 20 : 300; };
    const sync = () => {
      prev.disabled = list.scrollLeft < 8;
      next.disabled = list.scrollLeft > list.scrollWidth - list.clientWidth - 8;
    };
    const go = (dir) => { list.scrollBy({ left: dir * stepSize(), behavior: reduced ? 'auto' : 'smooth' }); track('gallery', { dir }); };
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    list.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  });
}

// ---------- Scroll-Szene: Text und Raster folgen dem Fortschritt ----------
function initScene() {
  const scene = $('[data-scene]');
  if (!scene) return;
  const beats = $$('[data-beat]', scene);
  const tablist = $('[data-scene-tabs]', scene);
  const tabs = tablist ? $$('.scene__tab', tablist) : [];
  const stage = $('[data-stage]', scene);
  const anchors = [0.12, 0.48, 0.94];
  if (tablist) {
    tablist.setAttribute('role', 'tablist');
    tabs.forEach((t) => t.setAttribute('role', 'tab'));
    beats.forEach((b, i) => { b.setAttribute('role', 'tabpanel'); if (tabs[i]) b.setAttribute('aria-labelledby', tabs[i].id); });
  }
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let activeIndex = -1, grid = -1, ticking = false, sceneTop = 0, sceneH = 1, ready = false;
  onLayout(() => { sceneTop = docTop(scene); sceneH = scene.offsetHeight; if (ready) onScroll(); });   // einmal gemessen (geom.js)
  const progress = () => clamp((window.scrollY - sceneTop) / Math.max(sceneH - window.innerHeight, 1), 0, 1);
  const update = () => {
    ticking = false;
    const p = progress();
    const index = p < 0.31 ? 0 : p < 0.65 ? 1 : 2;
    if (index !== activeIndex) {
      activeIndex = index;
      beats.forEach((b, i) => b.classList.toggle('is-active', i === index));
      tabs.forEach((t, i) => { t.setAttribute('aria-selected', String(i === index)); t.tabIndex = i === index ? 0 : -1; });
      track('scene-beat', { index });
    }
    const g = reduced ? (index === 1 ? 1 : 0) : Math.round((smooth(0.24, 0.32, p) - smooth(0.34, 0.46, p)) * 100) / 100;
    if (g !== grid && stage) { grid = g; stage.style.setProperty('--grid', g); }
  };
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
  ready = true;
  const goTo = (i) => {
    const top = docTop(scene);
    const total = scene.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + anchors[i] * total, behavior: reduced ? 'auto' : 'smooth' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => goTo(i));
    t.addEventListener('keydown', (e) => {
      const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      const n = clamp(i + dir, 0, tabs.length - 1);
      tabs[n].focus({ preventScroll: true });
      goTo(n);
    });
  });
}

// ---------- Start ----------
applyRequires();
fillConfig();
initTextFx();
initPauseOffscreen();
initReveal();
initHeroScroll();
initNav();
initModals();
initGalleries();
initScene();
initSectionTracking();

const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1));
// Lädt ein Modul erst, wenn sein Abschnitt etwa anderthalb Bildschirme entfernt ist (auch nach Sprung per Anker)
const near = (sel, load, margin = '150%') => {
  const el = $(sel);
  if (!('IntersectionObserver' in window)) { load(); return; }
  const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: `${margin} 0px` });
  io.observe(el);
};
idle(() => {
  if ($('a[data-metal-button]')) import('./metal-button.js').then((m) => { m.mountMetalButtons(); m.mountMetalControls(); }).catch((err) => console.error('[Websign Metall-Button]', err));
  if ($('.lg:not([data-metal-button])')) import('./liquid-glass.js').then((m) => m.initLiquidGlass()).catch((err) => console.error('[Websign Glas]', err));
  if ($('[data-glass-hero]')) import('./glass-reveal.js').then((m) => m.initGlassReveal(track)).catch((err) => console.error('[Websign Glas-Logo]', err));
  if ($('[data-stage]')) import('./scene.js').then((m) => m.initScenes()).catch((err) => { document.documentElement.classList.add('no-webgl'); console.error('[Websign 3D]', err); });
  if ($('[data-folders]')) import('./glass-folder.js').then((m) => m.initFolders(config, track)).catch((err) => console.error('[Websign Projekte]', err));
  if ($('[data-lens-carousel]')) near('[data-lens-carousel]', () => import('./curved-carousel.js').then((m) => m.mountLensCarousels()).catch((err) => console.error('[Websign Karussell]', err)));
  // Früh anstoßen (400 %): Das Video (4 MB) soll geladen sein, bevor man dort ankommt. Lädt das Skript nicht, bleibt ein Standbild.
  if ($('[data-scrub-video]')) near('[data-scrub-video]', () => import('./video-scrub.js').then((m) => m.initVideoScrub(track)).catch((err) => {
    document.querySelectorAll('[data-scrub-video]').forEach((s) => s.classList.add('vscrub--static'));
    console.error('[Websign Video-Szene]', err);
  }), '400%');
  if ($('[data-halftone-hero]')) import('./halftone-footer.js').then((m) => m.mountHalftoneHero()).catch((err) => console.error('[Websign Hero-Schriftzug]', err));
  if ($('[data-halftone-footer]')) near('[data-halftone-footer]', () => import('./halftone-footer.js').then((m) => m.mountHalftoneFooter()).catch((err) => console.error('[Websign Footer]', err)));
  if ($('[data-config-form]')) near('[data-config-form]', () => import('./configurator.js').then((m) => m.initConfigurator(config, track)).catch((err) => console.error('[Websign Konfigurator]', err)));
  if ($('[data-kf], [data-kf-preset]')) import('./motion.js').then((m) => m.initMotion()).catch((err) => console.error('[Websign Motion]', err));
  if ($('[data-count-to]')) import('./count.js').then((m) => m.initCount()).catch((err) => console.error('[Websign Zähler]', err));
  if ($('[data-signy]')) import('./signy.js').then((m) => m.mountSigny(config, track)).catch((err) => console.error('[Websign Signy]', err));
  if ($('video[data-video]')) import('./media.js').then((m) => m.initMedia()).catch((err) => console.error('[Websign Video]', err));
});
