// Websign · Lage von Abschnitten im Dokument, einmal gemessen statt bei jedem Bild.
// getBoundingClientRect() erzwingt Layout, sobald zuvor irgendwo ein Stil geändert wurde, und die Scroll-Rechnungen der Seite
// schreiben in jedem Bild Custom Properties. Mit der gemessenen Lage und window.scrollY geht dieselbe Rechnung ohne Layout:
// Abstand zum Viewport-Rand = Lage im Dokument - scrollY.
// Gilt für Elemente im normalen Fluss (Abschnitte), nicht für sticky oder fixed.

// Abstand zur Dokumentoberkante über die offsetTop-Kette (ohne transform, darum auch mitten in einer Bewegung richtig)
export function docTop(el) {
  let top = 0;
  for (let n = el; n; n = n.offsetParent) top += n.offsetTop;
  return top;
}

const subs = new Set();
let queued = 0, started = false;
const fire = () => { queued = 0; subs.forEach((fn) => fn()); };
const queue = () => { if (!queued) queued = requestAnimationFrame(fire); };

// Ruft fn sofort auf und danach jedes Mal, wenn sich das Layout ändern kann: Fenstergröße, Schriften, Bilder, später
// eingehängte Inhalte (Größe von <body>). Mehrere Abnehmer teilen sich einen Durchlauf.
export function onLayout(fn) {
  subs.add(fn);
  if (!started) {
    started = true;
    addEventListener('resize', queue);
    addEventListener('load', queue);
    if ('ResizeObserver' in window) new ResizeObserver(queue).observe(document.body);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  }
  fn();
}
