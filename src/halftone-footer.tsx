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

// Variante für den Hero: nur der Schriftzug aus Punkten, riesig und hoch HINTER dem Glas-Logo (wie ein Plakat-Titel).
// Markup in index.html, als erstes Kind von .hero__pin: <div class="hero__wordmark" data-halftone-hero aria-hidden="true"></div>
// Gedämpftes Blau statt Eisblau, damit Glas-Logo, Button und Text davor lesbar bleiben; unter der Maus leuchten die Punkte auf.
const HERO_PALETTE = { background: '#05070c', ink: '#2a4170', warm: '#8fb0ee' };
// Höhe der Buchstaben je Breite bei Streckung 1 (gemessen mit Syne 800 und crop -0.4): rund 0,11 der Breite
const GLYPH_PER_WIDTH = 0.11;

export async function mountHalftoneHero(scope: ParentNode = document): Promise<void> {
  const els = [...scope.querySelectorAll<HTMLElement>('[data-halftone-hero]')].filter((el) => !el.dataset.hfMounted);
  if (!els.length) return;
  try { await document.fonts.load('800 100px Syne', 'websign'); } catch { /* Ersatzschrift genügt */ }
  els.forEach((el) => {
    el.dataset.hfMounted = '';
    const root = createRoot(el);
    // Streckung so, dass die Buchstaben die Fläche füllen: je schmaler der Bildschirm, desto höher und schmaler wirken sie
    const draw = () => {
      const { width, height } = el.getBoundingClientRect();
      const stretch = Math.max(1.5, Math.min(width < 700 ? 3.6 : 9, (height * 0.93) / (Math.max(1, width) * GLYPH_PER_WIDTH)));
      root.render(
        <HalftoneWordmarkFooter
          wordmark="websign"
          label=""
          meta=""
          columns={[]}
          backToTop={false}
          palette={HERO_PALETTE}
          fontFamily={'"Syne", "Geist", Arial, sans-serif'}
          stretch={Math.round(stretch * 10) / 10}
          crop={-0.4}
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
