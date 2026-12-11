// Websign · Video-Szene „So könnte deine Website aussehen“ (Scrollen spult das Video)
// Nach der Idee der Komponente „scroll-locked-video-hero“ (21st.dev, Guglielmo Giannattasio), ohne React umgesetzt,
// damit sie ohne Build und ohne React-Download läuft. Die TSX-Fassung liegt in components/ui/scroll-locked-video-hero.tsx.
//
// <section class="vscrub" data-scrub-video data-scrub-distance="3600">
//   <div class="vscrub__pin">
//     <video data-src="assets/media/video/….mp4" data-fps="24" poster="….jpg" muted playsinline preload="none" aria-hidden="true"></video>
//     … .vscrub__title, .vscrub__tagline, .vscrub__hint, .vscrub__bar …
//   </div>
// </section>
//
// Bauweise wie Hero und Leistungs-Szene: Der Abschnitt ist (100 % Bildschirmhöhe + data-scrub-distance) hoch, .vscrub__pin
// bleibt per position: sticky stehen. Das Video-Bild hängt allein an der Scroll-Position: p = 0 am Anfang des Scrollwegs,
// p = 1 an seinem Ende. Es gibt KEINE Mausrad-, Touch- oder Tastatur-Abfangerei, kein Einrasten und kein scrollTo: Die Seite
// läuft immer nativ, egal wie schnell oder wie kräftig gescrollt wird (Mausrad, Trackpad-Schwung, Bildlaufleiste, Tastatur,
// Anker-Link, Touch-Fling). Was hier passiert, ist nur Darstellung.
//
// Glättung und Spulen:
//  - Der Spulstand folgt p mit einer zeitbasierten Glättung (unabhängig von der Bildrate, ohne Überschwingen).
//  - Das Video springt auf ganze Einzelbilder (data-fps). Es läuft immer genau ein Sprung; ist er fertig, geht der nächste
//    zum neuesten Wunsch. So staut sich bei schnellem Scrollen nie eine Warteschlange auf, und das Video landet auf jeden
//    Fall auf dem Bild, das zur endgültigen Position gehört.
//  - Außerhalb der Nähe des Abschnitts läuft nichts (kein Scroll-Listener, keine Animation).
// Ohne JavaScript, bei reduzierter Bewegung oder wenn das Video nicht lädt: Standbild mit Titel, ein Bildschirm hoch.

import { onLayout } from './geom.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (x) => x * x * (3 - 2 * x);
const INTRO = 0.05;    // erster Teil des Wegs: Titel verschwindet, Video steht auf dem ersten Bild
const OUTRO = 0.07;    // letzter Teil: Video steht auf dem Schlussbild, der Schlusssatz erscheint
const TAU = 0.08;      // Glättung in Sekunden: nach ca. 0,25 s ist der Abstand zum Ziel praktisch weg
const SEEK_GUARD = 700; // ms: bleibt „seeked“ so lange aus, nicht hängen bleiben

export function initVideoScrub(track = () => {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-scrub-video]').forEach((s) => setup(s, track));
}

function setup(section, track) {
  if (section.__scrub) return;
  const video = section.querySelector('video[data-src]');
  const pin = section.querySelector('.vscrub__pin');
  if (!video || !pin) return;
  section.__scrub = true;

  const $ = (sel) => section.querySelector(sel);
  const title = $('.vscrub__title'), tagline = $('.vscrub__tagline'), hint = $('.vscrub__hint'), bar = $('.vscrub__bar i');
  const veil = $('.vscrub__veil');   // dunkelt das helle Video ab, solange Titel oder Schlusssatz darauf stehen
  const run = Number(section.dataset.scrubDistance) || 3600;
  const fps = Number(video.dataset.fps) || 24;
  section.style.setProperty('--vscrub-run', `${run}px`);

  let duration = 0, nFrames = 1, ready = false, failed = false;
  let max = run;                       // Länge des Scrollwegs in px (Abschnittshöhe minus Bühnenhöhe)
  let top0 = 0, boxH = 0;              // Lage und Höhe des Abschnitts im Dokument, einmal gemessen (geom.js)
  let target = 0, current = 0, raf = 0, last = 0;
  let wantFrame = 0, issued = -1, seeking = false, guard = 0, fixes = 0;
  let source = '', retried = false;
  let listening = false, started = false, finished = false;
  const prev = {};                     // zuletzt geschriebene Werte: nur Änderungen gehen ins DOM

  const put = (el, key, prop, value) => {
    if (!el || prev[key] === value) return;
    prev[key] = value;
    el.style[prop] = value;
  };

  // ---------- Video laden ----------
  section.classList.add('vscrub--live');
  video.muted = true; video.playsInline = true; video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
  // Das Standbild (poster) ist das erste Videobild: Es bleibt stehen, bis das Video geladen ist, der Wechsel ist unsichtbar.
  const poster = video.getAttribute('poster');
  video.preload = 'auto';
  // Das Video wird einmal komplett geladen und als Blob eingesetzt: So lässt es sich auf jedem Server spulen (auch ohne
  // Range-Anfragen, etwa tools/serve.py), und rückwärts spulen muss nichts nachladen. Klappt das nicht, direkt per src.
  const useSrc = (src) => {
    source = src;
    video.src = src;
    video.load();
    // iOS lädt oft keine Videodaten, solange nichts abgespielt wurde: einmal stumm anspielen und sofort anhalten.
    // Wann das Anspielen „gelingt“, ist nicht vorhersehbar (Hintergrund-Tab, gedrosselter Browser, langsames Gerät): Läuft das
    // Video, hält hold() es an, egal wie spät. Ohne das lief es manchmal von selbst bis zum Ende, und die Tür war weg.
    const p = video.play();
    if (p && p.then) p.then(hold).catch(() => {}); else hold();
  };
  // Das Video darf nie von selbst laufen: Jedes Abspielen sofort anhalten und aufs Bild zurück, das zur Scroll-Lage gehört.
  const hold = () => { if (!video.paused) video.pause(); issued = -1; pump(); };
  ['playing', 'ended'].forEach((t) => video.addEventListener(t, hold));
  video.addEventListener('timeupdate', () => { if (!video.paused && !seeking) hold(); });   // Sicherheitsnetz: läuft es doch
  // Tab war im Hintergrund, Seite kam aus dem Zwischenspeicher zurück (Zurück-Taste): Der Browser gibt Videobilder gern frei.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) hold(); });
  addEventListener('pageshow', (e) => { if (e.persisted) hold(); });
  fetch(video.dataset.src, { priority: 'low' })    // niedrige Priorität: konkurriert nicht mit dem, was die Seite sofort braucht
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((b) => useSrc(URL.createObjectURL(b)))
    .catch(() => useSrc(video.dataset.src));

  const onReady = () => {
    if (ready || !(video.duration > 0)) return;
    duration = video.duration; ready = true;
    nFrames = Math.max(1, Math.round(duration * fps));
    section.classList.add('is-ready');
    render();
  };
  video.addEventListener('loadeddata', onReady);
  video.addEventListener('loadedmetadata', onReady);
  if (video.readyState >= 2) onReady();
  video.addEventListener('error', () => {
    if (failed) return;
    // Erst einmal neu ansetzen: Ein verlorener Decoder (Ruhezustand, Speicherdruck) ist kein defektes Video.
    if (!retried && source && ready) {
      retried = true; ready = false; seeking = false; issued = -1; clearTimeout(guard);
      section.classList.remove('is-ready');
      useSrc(source);
      return;
    }
    // Video fehlt oder Format nicht unterstützt: zurück zum Standbild
    failed = true; detach();
    clearTimeout(guard); cancelAnimationFrame(raf); raf = 0;
    const r = section.getBoundingClientRect(), before = section.offsetHeight;
    section.classList.remove('vscrub--live', 'is-ready');
    section.classList.add('vscrub--static');        // Scrollweg wieder weg, ein Bildschirm hoch
    const delta = before - section.offsetHeight;
    // Die Seite soll dabei nicht springen: Liegt die Sektion über dem Bildschirm, bleibt der Inhalt stehen;
    // steckt man mittendrin, geht es an ihren Anfang.
    if (r.bottom <= 0) window.scrollBy({ top: -delta, behavior: 'instant' });
    else if (r.top < 0) window.scrollBy({ top: r.top, behavior: 'instant' });
    if (poster) video.poster = poster;
    [title, tagline, veil, video, hint, bar].forEach((el) => el && el.removeAttribute('style'));
  }, true);

  // ---------- Spulen: immer nur ein Sprung gleichzeitig, danach der neueste Wunsch ----------
  video.addEventListener('seeked', () => { seeking = false; clearTimeout(guard); pump(); });
  const timeFor = (f) => Math.min(Math.max(0, duration - 0.001), (f + 0.5) / fps);   // Bildmitte: sicher das richtige Bild
  const frameFor = (p) => Math.round(clamp((p - INTRO) / (1 - INTRO - OUTRO), 0, 1) * (nFrames - 1));
  function pump() {
    if (!ready || failed || seeking) return;
    if (!video.paused) video.pause();
    if (wantFrame === issued) {
      // Schon dort angekommen? Dann stimmt das Bild, außer das Video hat sich inzwischen bewegt (zwei Korrekturen höchstens,
      // damit ein Browser, der Zeiten anders rundet, nie in eine Endlosschleife aus Sprüngen gerät).
      if (fixes >= 2 || Math.abs(video.currentTime - timeFor(issued)) < 0.75 / fps) return;
      fixes++;
    } else fixes = 0;
    issued = wantFrame; seeking = true;
    clearTimeout(guard);
    guard = setTimeout(() => { seeking = false; issued = -1; pump(); }, SEEK_GUARD);   // Sprung ging verloren: neu ansetzen
    video.currentTime = timeFor(issued);
  }

  // ---------- Darstellung ----------
  function render() {
    if (failed) return;
    wantFrame = frameFor(current);
    pump();
    const ti = smooth(1 - clamp(current / INTRO, 0, 1));
    put(title, 'to', 'opacity', ti.toFixed(3));
    put(title, 'tt', 'transform', `translateY(${((1 - ti) * -24).toFixed(1)}px) scale(${(0.96 + ti * 0.04).toFixed(4)})`);
    put(title, 'tf', 'filter', ti > 0.999 ? '' : `blur(${((1 - ti) * 10).toFixed(2)}px)`);
    const to = smooth(clamp((current - (1 - OUTRO)) / OUTRO, 0, 1));
    put(veil, 'vo', 'opacity', Math.max(ti, to * 0.6).toFixed(3));
    put(tagline, 'go', 'opacity', to.toFixed(3));
    put(tagline, 'gt', 'transform', `translateY(${((1 - to) * 20).toFixed(1)}px) scale(${(0.97 + to * 0.03).toFixed(4)})`);
    put(tagline, 'gf', 'filter', to > 0.999 ? '' : `blur(${((1 - to) * 8).toFixed(2)}px)`);
    put(tagline, 'gv', 'visibility', to < 0.001 ? 'hidden' : '');   // aria-hidden: ungesehen nichts zeichnen
    if (hint) {
      const gone = current > 0.002;
      if (prev.hint !== gone) { prev.hint = gone; hint.classList.toggle('is-gone', gone); }
    }
    put(bar, 'b', 'transform', `scaleX(${current.toFixed(4)})`);
    put(video, 'v', 'transform', `scale(${(1 + current * 0.04).toFixed(4)})`);
  }

  // ---------- Position lesen und glätten ----------
  // Gemessen wird nur bei Größen- und Layoutänderungen. In jedem Bild nach der Lage zu fragen (getBoundingClientRect) erzwingt
  // Layout, sobald irgendwo im selben Bild ein Stil geändert wurde.
  const measure = () => {
    boxH = section.offsetHeight;
    max = Math.max(1, boxH - pin.offsetHeight);
    top0 = section.getBoundingClientRect().top + window.scrollY;
  };
  const progress = () => clamp((window.scrollY - top0) / max, 0, 1);
  function frame(ts) {
    raf = 0;
    const dt = last ? Math.min(0.1, (ts - last) / 1000) : 1 / 60;
    last = ts;
    const top = top0 - window.scrollY;   // Abstand der Oberkante zum Fenster
    target = clamp(-top / max, 0, 1);
    current += (target - current) * (1 - Math.exp(-dt / TAU));   // gleich schnell bei 60, 120 oder 240 Hz
    if (Math.abs(target - current) < 0.0002) current = target;
    render();
    // Messung nur, wenn die Sektion wirklich im Bild ist (nicht beim bloßen Nachstellen von weit weg)
    if (top + boxH > 0 && top < innerHeight) {
      if (!started && target > 0.002) { started = true; track('video-scrub', { state: 'start' }); }
      if (!finished && current >= 0.999) { finished = true; track('video-scrub', { state: 'ende' }); }
    }
    if (current !== target) raf = requestAnimationFrame(frame); else last = 0;
  }
  const kick = () => { if (!raf && !failed) raf = requestAnimationFrame(frame); };
  // Ohne Glättung auf die Lage stellen (Seite geladen, Sektion kommt in Reichweite, Größe geändert)
  const snap = () => { measure(); target = current = progress(); render(); };

  // ---------- Nur in der Nähe zuhören ----------
  let ro = null;
  function attach() {
    if (listening || failed) return;
    listening = true;
    snap();
    addEventListener('scroll', kick, { passive: true });
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => { measure(); kick(); });
      ro.observe(section); ro.observe(pin);
    }
  }
  function detach() {
    if (!listening) return;
    listening = false;
    removeEventListener('scroll', kick);
    removeEventListener('resize', kick);
    if (ro) { ro.disconnect(); ro = null; }
    cancelAnimationFrame(raf); raf = 0; last = 0;
    snap();   // wer wegscrollt, lässt das Video am passenden Ende stehen (oben: Anfang, unten: letztes Bild)
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      const near = entries[entries.length - 1].isIntersecting;
      if (near) attach(); else detach();
    }, { rootMargin: '50% 0px' }).observe(section);
  } else attach();

  // Ändert sich weiter oben auf der Seite etwas (Schrift, Bild, Fenstergröße), verschiebt sich die Lage dieses Abschnitts
  onLayout(() => { measure(); if (listening) kick(); });
  snap();
}
