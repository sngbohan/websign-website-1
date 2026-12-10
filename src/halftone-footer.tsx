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

// Variante für den Hero: nur der Schriftzug aus Punkten, am Boden des Bildschirms, ohne Link-Spalten.
// Markup in index.html: <div class="hero__wordmark" data-halftone-hero aria-hidden="true"></div>
export async function mountHalftoneHero(scope: ParentNode = document): Promise<void> {
  const els = [...scope.querySelectorAll<HTMLElement>('[data-halftone-hero]')].filter((el) => !el.dataset.hfMounted);
  if (!els.length) return;
  try { await document.fonts.load('800 100px Syne', 'websign'); } catch { /* Ersatzschrift genügt */ }
  els.forEach((el) => {
    el.dataset.hfMounted = '';
    createRoot(el).render(
      <HalftoneWordmarkFooter
        wordmark="websign"
        label=""
        meta=""
        columns={[]}
        backToTop={false}
        palette={PALETTE}
        fontFamily={'"Syne", "Geist", Arial, sans-serif'}
        stretch={1.7}
        crop={-0.4}
        height="100%"
      />,
    );
  });
}
