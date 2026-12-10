// Websign · React-Insel: Liquid-Metal-Buttons (components/ui/liquid-metal-button.tsx).
// Gebaut mit `npm run build` nach assets/js/metal-button.js; React teilt sie sich über einen gemeinsamen Chunk
// (assets/js/chunks/) mit den anderen Inseln.
//
// Markup in index.html:  <a class="lg lg--nav" href="#konfigurator" data-metal-button="nav">Projekt konfigurieren</a>
// Der Link bleibt im DOM (Ziel, Tracking, Fallback). Sobald der Metall-Knopf steht, wird der Link versteckt und
// ein Klick auf den Knopf löst einen Klick auf den Link aus: Anker-Sprung und data-track laufen also unverändert.
// Startet der Shader nicht (kein WebGL), verschwindet der Metall-Knopf wieder und der Link bleibt sichtbar.
import { createRoot } from 'react-dom/client';
import { useState, type ReactNode } from 'react';
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button';

const SIZES = {
  nav: { height: 34, fontSize: 13, padX: 36 },
  xl: { height: 60, fontSize: 17, padX: 64 },
} as const;

function textWidth(text: string, fontSize: number, font: string): number {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return text.length * fontSize * 0.6;
  ctx.font = `${fontSize}px ${font}`;
  return Math.ceil(ctx.measureText(text).width);
}

// Textfarbe passend zur Stelle: Der Kern des Knopfes ist schwarz, die Schrift hellt sich daher je nach Untergrund ab.
// Dunkler Untergrund: das Eisblau der Marke (--brand-ice). Heller Untergrund: reines Weiß, damit der Kontrast zum Kern hoch bleibt.
// Kern leicht blau, passend zum tiefen Nachtblau der Seite
const CORE = { coreFrom: '#0f1626', coreTo: '#03060d', textGlow: '140, 180, 255' };

function surroundsDark(el: Element): boolean {
  for (let n: Element | null = el.parentElement; n; n = n.parentElement) {
    const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
    if (m && (m.length < 4 || Number(m[3]) > 0.5)) {
      const [r, g, b] = m.map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.55;
    }
  }
  return false;
}
function textColorFor(el: Element): string {
  if (!surroundsDark(el)) return '#ffffff';
  return getComputedStyle(document.documentElement).getPropertyValue('--brand-ice').trim() || '#dbe6f7';
}

function MetalLink({ link, size }: { link: HTMLAnchorElement; size: keyof typeof SIZES }) {
  const [failed, setFailed] = useState(false);
  const s = SIZES[size];
  const label = link.textContent?.trim() || 'Projekt konfigurieren';
  const width = textWidth(label, s.fontSize, getComputedStyle(link).fontFamily) + s.padX;

  if (failed) {
    link.hidden = false;
    link.style.removeProperty('display');
    return null;
  }
  return (
    <LiquidMetalButton
      label={label}
      width={width}
      height={s.height}
      fontSize={s.fontSize}
      textColor={textColorFor(link)}
      {...CORE}
      onClick={() => link.click()}
      onFailed={() => setFailed(true)}
    />
  );
}

export function mountMetalButtons(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[data-metal-button]').forEach((link) => {
    if (link.dataset.metalMounted) return;
    link.dataset.metalMounted = '';
    const size = (link.dataset.metalButton as keyof typeof SIZES) in SIZES ? (link.dataset.metalButton as keyof typeof SIZES) : 'nav';
    const host = document.createElement('span');
    host.className = 'metal-host';
    link.after(host);
    link.style.display = 'none';
    createRoot(host).render(<MetalLink link={link} size={size} />);
  });
}

// ---- Vorhandene Bedienknöpfe (Menü, Schließen, Pfeile, Tabs, Plus, Plan-Werkzeuge) ----
// Der Knopf der Seite bleibt das echte Bedienelement (Fokus, Tastatur, aria-selected/-pressed, disabled, Klick-Handler).
// Die Insel legt nur das Metall hinein (Klasse .metal-deco in site.css) und verbirgt Icon und Text des Originals.
// Aus Rücksicht auf die WebGL-Grenze der Browser läuft der Shader nur, solange der Knopf im Bild ist.
const SELECTOR = '.nav__menu-btn, .icon-btn, .scene__tab, .fcard__plus, .viewer__btn, .gallery__arrow, .plan__tool';

function Deco({ btn, w, h, label, useHref, iconPx, fontSize }: { btn: HTMLElement; w: number; h: number; label: string; useHref: string; iconPx: number; fontSize: number }): ReactNode {
  const color = textColorFor(btn);
  const icon = useHref ? (
    <svg width={iconPx} height={iconPx} aria-hidden="true" style={{ color, stroke: 'currentColor', fill: 'none', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', filter: 'drop-shadow(0 0 3px rgba(140,180,255,0.9)) drop-shadow(0 0 9px rgba(140,180,255,0.55))' }}>
      <use href={useHref} />
    </svg>
  ) : undefined;
  return (
    <LiquidMetalButton
      label={label}
      viewMode={useHref ? 'icon' : 'text'}
      icon={icon}
      width={w}
      height={h}
      fontSize={fontSize}
      textColor={color}
      {...CORE}
      target={btn}
    />
  );
}

function mountDecor(btn: HTMLElement): void {
  if (btn.dataset.metalDeco) return;
  btn.dataset.metalDeco = '';
  const host = document.createElement('span');
  host.className = 'metal-deco';
  host.setAttribute('aria-hidden', 'true');
  let root: ReturnType<typeof createRoot> | null = null;

  const show = () => {
    if (root) return;
    const rect = btn.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    const cs = getComputedStyle(btn);
    const use = btn.querySelector('svg use');
    const svg = btn.querySelector('svg');
    const useHref = use?.getAttribute('href') ?? '';
    const iconPx = svg ? Math.round(svg.getBoundingClientRect().width) || 16 : 16;
    const label = btn.getAttribute('aria-label') || btn.textContent?.trim() || '';
    const w = Math.round(rect.width), h = Math.round(rect.height);
    const circle = Math.abs(w - h) <= 2 ? Math.max(w, h) : w;
    btn.classList.add('has-metal');
    btn.append(host);
    root = createRoot(host);
    root.render(<Deco btn={btn} w={circle} h={h} label={label} useHref={useHref} iconPx={Math.min(iconPx, Math.round(h * 0.45) + 4)} fontSize={parseFloat(cs.fontSize) || 14} />);
  };
  const hide = () => {
    if (!root) return;
    root.unmount();
    root = null;
    host.remove();
    btn.classList.remove('has-metal');
  };

  if (!('IntersectionObserver' in window)) { show(); return; }
  new IntersectionObserver((entries) => {
    for (const e of entries) (e.isIntersecting ? show : hide)();
  }, { rootMargin: '100px' }).observe(btn);
}

export function mountMetalControls(): void {
  document.querySelectorAll<HTMLElement>(SELECTOR).forEach(mountDecor);
}
