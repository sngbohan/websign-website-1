// Websign · React-Insel: Footer mit Halbton-Schriftzug (components/ui/halftone-wordmark-footer.tsx).
// Gebaut mit `npm run build` nach assets/js/halftone-footer.js; React teilt sie sich über einen gemeinsamen Chunk
// (assets/js/chunks/) mit den anderen Inseln. Die Komponente bringt ihr eigenes CSS mit und nutzt kein Tailwind.
//
// Markup in index.html:
//   <div data-halftone-footer> … statische Link-Liste als Ersatz (ohne JavaScript sichtbar) … </div>
// Die Insel liest die Links aus diesem Ersatzinhalt, so steht jeder Link nur an einer Stelle.
import { createRoot } from 'react-dom/client';
import HalftoneWordmarkFooter, { type FooterColumn } from '@/components/ui/halftone-wordmark-footer';

// Websign-Farben: Nachtblau-Fläche (--surface im dunklen Thema), Punkte in Eisblau (--brand-ice), Wärme in hellem Markenblau
const PALETTE = { background: '#05070c', ink: '#c6d2e5', warm: '#6f93d6' };

function readColumns(el: HTMLElement): FooterColumn[] {
  return [...el.querySelectorAll<HTMLElement>('[data-hf-col]')].map((col) => ({
    title: col.dataset.hfCol || '',
    links: [...col.querySelectorAll<HTMLAnchorElement>('a')].map((a) => ({
      label: a.textContent?.trim() || '',
      href: a.getAttribute('href') || '#',
    })),
  }));
}

export async function mountHalftoneFooter(scope: ParentNode = document): Promise<void> {
  const els = [...scope.querySelectorAll<HTMLElement>('[data-halftone-footer]')].filter((el) => !el.dataset.hfMounted);
  if (!els.length) return;
  // Die Schrift muss geladen sein, bevor der Schriftzug in Punkte gesetzt wird (Canvas lädt sie nicht von selbst)
  try { await document.fonts.load('800 100px Syne', 'websign'); } catch { /* Ersatzschrift genügt */ }
  els.forEach((el) => {
    el.dataset.hfMounted = '';
    const columns = readColumns(el);
    createRoot(el).render(
      <HalftoneWordmarkFooter
        wordmark="websign"
        label="Websign"
        meta="© 2026 · Webdesign, Branding & 3D"
        columns={columns}
        backToTopLabel="Nach oben ↑"
        palette={PALETTE}
        fontFamily={'"Syne", "Geist", Arial, sans-serif'}
        monoFamily={'"Geist", "Geist Fallback", Arial, sans-serif'}
        stretch={3.5}
        widen={1}
        crop={-0.4}
        height="clamp(580px, 49vw, 740px)"
      />,
    );
  });
}

// Variante für den Hero: Großbuchstaben in Anton, vom Boden bis zur Oberkante, HINTER dem Glas-Logo (wie ein Plakat-Titel).
// Markup in index.html, als erstes Kind von .hero__pin: <div class="hero__wordmark" data-halftone-hero aria-hidden="true"></div>
// Gedämpftes Blau statt Eisblau, damit Glas-Logo, Button und Text davor lesbar bleiben; unter der Maus leuchten die Punkte auf.
const HERO_PALETTE = { background: '#05070c', ink: '#233a68', warm: '#8fb0ee' };
const HERO_FONT = '"Anton", "Impact", "Arial Narrow", sans-serif';
const HERO_WORD = 'WEBSIGN';

// Verhältnis Buchstabenhöhe zu Breite bei Streckung 1 (die Komponente passt das Wort auf 1,02 × Breite ein)
function glyphRatio(): number {
  const c = document.createElement('canvas').getContext('2d');
  if (!c) return 0.3;
  c.font = `400 100px ${HERO_FONT}`;
  const m = c.measureText(HERO_WORD);
  return (m.actualBoundingBoxAscent || 73) / Math.max(1, m.width) / 1.02;
}

export async function mountHalftoneHero(scope: ParentNode = document): Promise<void> {
  const els = [...scope.querySelectorAll<HTMLElement>('[data-halftone-hero]')].filter((el) => !el.dataset.hfMounted);
  if (!els.length) return;
  try { await document.fonts.load('400 100px Anton', HERO_WORD); } catch { /* Ersatzschrift genügt */ }
  const ratio = glyphRatio();
  els.forEach((el) => {
    el.dataset.hfMounted = '';
    const root = createRoot(el);
    // Streckung so, dass die Buchstaben die ganze Höhe füllen (unten bündig, oben bis zum Rand)
    const draw = () => {
      // Layout-Maße: el steckt im Hero in einem Element mit transform (scaleY 0,9 → 1), das Rechteck wäre zu niedrig
      const width = el.offsetWidth, height = el.offsetHeight;
      const stretch = Math.max(1, (height * 0.97) / (Math.max(1, width) * ratio));
      root.render(
        <HalftoneWordmarkFooter
          wordmark={HERO_WORD}
          label=""
          meta=""
          columns={[]}
          backToTop={false}
          palette={HERO_PALETTE}
          fontFamily={HERO_FONT}
          fontWeight={400}
          stretch={Math.round(stretch * 100) / 100}
          crop={0}
          height="100%"
        />,
      );
    };
    draw();
    let timer = 0;
    new ResizeObserver(() => { window.clearTimeout(timer); timer = window.setTimeout(draw, 150); }).observe(el);

    // Glas, Claim und Button liegen über dem Schriftzug und fangen die Maus ab: Die Bewegung wird an ihn weitergereicht.
    const hero = el.closest<HTMLElement>('.hero') || el;
    const target = () => el.querySelector<HTMLElement>('.hwf-root');
    const relay = (type: string) => (e: PointerEvent) => {
      if (type === 'pointerdown' && (e.target as HTMLElement).closest('a,button')) return;
      target()?.dispatchEvent(new PointerEvent(type, { clientX: e.clientX, clientY: e.clientY, bubbles: false }));
    };
    hero.addEventListener('pointermove', relay('pointermove'));
    hero.addEventListener('pointerdown', relay('pointerdown'));
    hero.addEventListener('pointerleave', relay('pointerleave'));
  });
}
