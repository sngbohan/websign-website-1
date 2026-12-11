// Websign · React-Insel: Signy, der kleine KI-Assistent (Avatar: components/ui/components-primitives-avatar.tsx, Preset „tiefsee“).
// Gebaut mit `npm run build` nach assets/js/signy.js; main.js lädt ihn, wenn die Seite ruhig ist.
//
// Markup in index.html:  <div data-signy></div>  (leerer Platzhalter am Ende von <body>)
// Ohne JavaScript erscheint Signy nicht; die Seite verliert dadurch nichts.
//
// Antworten:
//   · config.signy.endpoint gesetzt → POST { messages: [{ role, content }] } als JSON, erwartet { reply: "…" }.
//     Der Endpunkt (z. B. ein kleiner Worker mit Claude-API) hält den API-Schlüssel; der Browser sieht ihn nie.
//   · endpoint null → Signy antwortet aus den Inhalten dieser Seite (ANSWERS unten). Kein Text verlässt den Browser.
//     Scheitert der Endpunkt, fällt er ebenfalls darauf zurück.
//
// Stil: assets/css/signy.css (eigene Klassen) plus Tailwind-Klassen des Avatars aus assets/css/glow-cards.css.
import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUp, X } from 'lucide-react';
import Avatar from '@/components/ui/components-primitives-avatar';

type Track = (name: string, detail?: Record<string, unknown>) => void;
interface SignyConfig {
  signy?: { endpoint?: string | null };
  contact?: { email?: string | null; bookingUrl?: string | null; responseTime?: string | null };
}
type Action = { label: string; href: string };
type Msg = { role: 'user' | 'assistant'; content: string; actions?: Action[] };

// Tailwind-Klassen des Avatars stecken in glow-cards.css. Die Karten-Insel lädt dieselbe Datei und erkennt sie an
// data-glow-css (src/glow-cards.tsx): Signy setzt das Merkmal mit, damit die Datei nicht zweimal geladen wird.
const GLOW_CSS = new URL('../css/glow-cards.css', import.meta.url).href;
const SIGNY_CSS = new URL('../css/signy.css', import.meta.url).href;
const REMOTE_TIMEOUT_MS = 25000;
const REMOTE_HISTORY = 20;  // so viele Nachrichten gehen höchstens an den Endpunkt
const GREETING = 'Hi, ich bin Signy. Ich kenne mich mit allem aus, was Websign macht. Was möchtest du wissen?';
const CHIPS = ['Was macht Websign?', 'Was kostet eine Website?', 'Wie läuft ein Projekt ab?', 'Kontakt'];
const TO_CONFIG: Action = { label: 'Projekt konfigurieren', href: '#konfigurator' };

function loadCss(href: string, marker?: string): Promise<void> {
  if ([...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].some((l) => l.href === href)) return Promise.resolve();
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    if (marker) link.setAttribute(marker, '');
    link.onload = link.onerror = () => resolve(); // Signy darf auch ohne Feinschliff erscheinen
    document.head.append(link);
  });
}

// ---- Antworten aus den Inhalten der Seite ----
// Reihenfolge zählt: Die erste Regel, deren Stichwort vorkommt, antwortet.
// Stichwörter mit Leer- oder Sonderzeichen gelten als Wortfolge im Text, kurze (bis 3 Zeichen) nur als ganzes Wort
// („ki“ trifft nicht „Skizze“, „hi“ nicht „Schilder“), längere auch innerhalb eines Wortes („shop“ in „Onlineshop“).
function localAnswer(text: string, cfg: SignyConfig): Msg {
  const t = text.toLowerCase();
  const words: string[] = t.match(/[\p{L}\p{N}]+/gu) ?? [];
  const has = (...keys: string[]) =>
    keys.some((k) => (/[^\p{L}\p{N}]/u.test(k) ? t.includes(k) : k.length <= 3 ? words.includes(k) : words.some((w) => w.includes(k))));
  const email = cfg.contact?.email;
  const mail: Action[] = email ? [{ label: 'E-Mail schreiben', href: `mailto:${email}` }] : [];
  const reply = (content: string, actions: Action[] = []): Msg => ({ role: 'assistant', content, actions });

  if (has('preis', 'kost', 'budget', 'teuer', 'günstig', '€', 'euro'))
    return reply('Das hängt von Projektart, Umfang und Extras ab. Im Konfigurator stellst du dein Projekt in fünf Schritten zusammen und bekommst danach einen Richtpreis.', [TO_CONFIG]);
  if (has('ablauf', 'schritt', 'prozess', 'dauer', 'lange', 'wie läuft', 'vorgehen'))
    return reply('Fünf Schritte: 1. Kennenlernen, 2. Konzept, 3. Design mit deinem Feedback, 4. Entwicklung für jeden Bildschirm, 5. Launch. Danach weißt du, wie es weitergeht.', [{ label: 'Zum Ablauf', href: '#ablauf' }, TO_CONFIG]);
  if (has('kontakt', 'mail', 'erreich', 'telefon', 'anruf', 'termin', 'sprechen', 'gespräch'))
    return email
      ? reply(`Schreib uns an ${email}${cfg.contact?.responseTime ? `, wir melden uns innerhalb von ${cfg.contact.responseTime}` : ''}. Oder stell dein Projekt im Konfigurator zusammen, dann haben wir gleich alles Wichtige.`, [...mail, ...(cfg.contact?.bookingUrl ? [{ label: 'Termin buchen', href: cfg.contact.bookingUrl }] : []), TO_CONFIG])
      : reply('Am schnellsten geht es über den Konfigurator: Projekt zusammenstellen, abschicken, wir melden uns.', [TO_CONFIG]);
  if (has('3d', 'motion', 'animation', 'bewegung', 'modell'))
    return reply('3D und Motion sind unsere Spezialität: Modelle, Scroll-Szenen und Animationen, die dein Angebot erklären statt nur zu schmücken. Das Logo auf dieser Seite berechnet dein Browser gerade live.', [TO_CONFIG]);
  if (has('logo', 'marke', 'branding', 'brand', 'farbe', 'schrift'))
    return reply('Branding heißt bei uns: Logo, Farben, Schrift und Tonfall, plus die Regeln, damit alles überall gleich aussieht. Marke und Website entstehen aus einem Guss.', [TO_CONFIG]);
  if (has('shop', 'onepager', 'one-pager', 'landing', 'portfolio', 'blog', 'unternehmen', 'relaunch', 'art von website'))
    return reply('Wir bauen One-Pager, Landingpages, Unternehmensseiten, Shops, Portfolios und Blogs, neu oder als Relaunch. Welche Art passt, wählst du im ersten Schritt des Konfigurators.', [TO_CONFIG]);
  if (has('projekte', 'referenz', 'beispiel', 'arbeiten zeigen', 'eure arbeiten'))
    return reply('Unsere Arbeiten liegen weiter unten in den Glasordnern. Und ehrlich gesagt: Diese Seite ist selbst der beste Beweis.', [{ label: 'Zu den Projekten', href: '#projekte' }]);
  if (has('für wen', 'zielgruppe', 'kunden', 'start-up', 'startup', 'gründer', 'lokal', 'premium'))
    return reply('Wir arbeiten für lokale Unternehmen, die gefunden werden wollen, für Start-ups und Gründer, die von Tag eins ernst genommen werden wollen, und für Premium- und Lifestyle-Marken.', [TO_CONFIG]);
  if (has('was macht', 'websign', 'leistung', 'angebot', 'macht ihr', 'was könnt'))
    return reply('Websign gestaltet und entwickelt Websites, Marken und 3D-Erlebnisse aus einem Studio: Branding, Webdesign und Entwicklung sowie 3D und Motion Design.', [{ label: 'Leistungen ansehen', href: '#leistungen' }, TO_CONFIG]);
  if (has('signy', 'wer bist', 'bist du', 'ki', 'bot'))
    return reply('Ich bin Signy, der Assistent von Websign. Ich beantworte Fragen zu Leistungen, Ablauf und Anfrage. Für alles Persönliche ist das Team da.', mail);
  if (has('hallo', 'hi', 'hey', 'moin', 'servus', 'guten'))
    return reply('Hallo! Frag mich zu Leistungen, Preisen oder dem Ablauf, oder starte direkt mit deinem Projekt.', [TO_CONFIG]);
  if (has('danke', 'super', 'cool', 'top'))
    return reply('Gern! Wenn du so weit bist, wartet der Konfigurator auf dich.', [TO_CONFIG]);
  return reply('Das kann ich dir nicht sicher beantworten. Das Team weiß es bestimmt, schreib uns einfach.', mail.length ? mail : [TO_CONFIG]);
}

async function remoteAnswer(endpoint: string, history: Msg[]): Promise<Msg> {
  // Die Begrüßung bleibt im Browser: Chat-APIs wie die von Claude erwarten zuerst eine Nachricht des Nutzers.
  let messages = history.slice(-REMOTE_HISTORY);
  while (messages.length && messages[0].role !== 'user') messages = messages.slice(1);
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), REMOTE_TIMEOUT_MS);
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: messages.map(({ role, content }) => ({ role, content })) }),
    signal: abort.signal,
  }).finally(() => clearTimeout(timer));
  if (!res.ok) throw new Error(`Signy-Endpunkt: ${res.status}`);
  const data = (await res.json()) as { reply?: unknown };
  if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('Signy-Endpunkt: leere Antwort');
  return { role: 'assistant', content: data.reply.trim() };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const prefers = (query: string) => window.matchMedia?.(query).matches ?? false;
const DOCK_MEDIA = '(max-width: 1068px)';  // = Breakpoint der .plan-dock in site.css
// iPad und Handy: kleinere Kugel ohne Körnung, kompaktes Fenster (.signy--touch in signy.css)
const TOUCH_MEDIA = '(hover: none), (pointer: coarse), (max-width: 1024px)';

function useMedia(query: string): boolean {
  const [match, setMatch] = useState(() => prefers(query));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setMatch(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [query]);
  return match;
}

function Signy({ cfg, track }: { cfg: SignyConfig; track: Track }) {
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: GREETING }]);
  const [docked, setDocked] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);   // Frage, die kam, während Signy noch schrieb
  const restoreFocus = useRef(false);
  const touch = useMedia(TOUCH_MEDIA);

  // Einmal pro Seitenaufruf grüßt Signy nach einer Weile von selbst (nur die Sprechblase, kein Fenster).
  // Bewusst ohne sessionStorage: Die Seite speichert nichts im Browser (tools/check.mjs, Regel 5).
  const greeted = useRef(false);
  useEffect(() => {
    const id = setTimeout(() => { if (!greeted.current) setTeaser(true); }, 9000);
    return () => clearTimeout(id);
  }, []);

  // Die mobile Bauplan-Leiste des Konfigurators sitzt ebenfalls unten: Signy macht ihr Platz
  // (sichtbar nur unter 1068 px, mit .is-on, ohne hidden und nicht während des Tippens: .is-typing)
  useEffect(() => {
    const dock = document.querySelector<HTMLElement>('.plan-dock');
    if (!dock) return;
    const sync = () =>
      setDocked(dock.classList.contains('is-on') && !dock.classList.contains('is-typing') && !dock.hidden && getComputedStyle(dock).display !== 'none');
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(dock, { attributes: true, attributeFilter: ['class', 'hidden'] });
    const mq = window.matchMedia(DOCK_MEDIA);
    mq.addEventListener('change', sync);
    return () => { mo.disconnect(); mq.removeEventListener('change', sync); };
  }, []);

  useEffect(() => {
    // Auf Touch-Geräten nicht sofort ins Feld: Die Bildschirmtastatur würde den halben Chat verdecken
    if (open && !touch) field.current?.focus();
    // Nach dem Schließen zurück zum Launcher; erst jetzt, weil er auf dem Handy bei offenem Fenster ausgeblendet ist.
    // Auf Touch-Geräten ohne Fokus: Safari zeichnet sonst einen Fokusrahmen um die Kugel.
    if (!open && restoreFocus.current) {
      restoreFocus.current = false;
      if (!touch) launcher.current?.focus();
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps


  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: prefers('(prefers-reduced-motion: reduce)') ? 'auto' : 'smooth' });
  }, [msgs, busy]);

  const show = () => {
    setOpen(true);
    setTeaser(false);
    greeted.current = true;
    track('signy_open');
  };
  const hide = () => {
    restoreFocus.current = true;
    setOpen(false);
  };

  async function ask(text: string) {
    const q = text.trim();
    if (!q) return;
    if (busy) {
      // Nicht verwerfen: Die Frage geht raus, sobald die laufende Antwort steht (Effekt unten)
      pending.current = pending.current ? `${pending.current}\n${q}` : q;
      setInput('');
      return;
    }
    const history: Msg[] = [...msgs, { role: 'user', content: q }];
    setMsgs(history);
    setInput('');
    setBusy(true);
    track('signy_ask');
    let answer: Msg;
    const endpoint = cfg.signy?.endpoint;
    try {
      answer = endpoint ? await remoteAnswer(endpoint, history) : (await wait(500 + Math.random() * 500), localAnswer(q, cfg));
    } catch (err) {
      console.error('[Websign Signy]', err);
      answer = localAnswer(q, cfg);
    }
    setMsgs((m) => [...m, answer]);
    setBusy(false);
  }

  useEffect(() => {
    if (busy || !pending.current) return;
    const q = pending.current;
    pending.current = null;
    void ask(q);
  }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps -- ask ist hier die Fassung mit dem neuesten Verlauf

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void ask(input);
    }
  };
  const follow = (a: Action) => {
    track('signy_action', { href: a.href });
    if (a.href.startsWith('#')) setOpen(false);
  };

  return (
    <div
      className={`signy${docked && !open ? ' signy--docked' : ''}${touch ? ' signy--touch' : ''}`}
      onKeyDown={(e) => e.key === 'Escape' && open && hide()}
    >
      {open && (
        <section className="signy__panel" role="dialog" aria-label="Chat mit Signy" aria-modal="false">
          <header className="signy__head">
            <Avatar size="sm" interactive={false} thinking={busy} grain={!touch} />
            <div className="signy__title">
              <strong>Signy</strong>
              <span>{busy ? 'schreibt …' : 'KI-Assistent von Websign'}</span>
            </div>
            <button type="button" className="signy__close" onClick={hide} aria-label="Chat schließen">
              <X size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </header>

          <div className="signy__log" ref={log} role="log" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`signy__msg signy__msg--${m.role}`}>
                <p>{m.content}</p>
                {!!m.actions?.length && (
                  <div className="signy__actions">
                    {m.actions.map((a) => (
                      <a key={a.href} href={a.href} onClick={() => follow(a)}>{a.label}</a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="signy__msg signy__msg--assistant signy__typing">
                <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
                <span className="sr-only">Signy schreibt …</span>
              </div>
            )}
            {msgs.length === 1 && (
              <div className="signy__chips">
                {CHIPS.map((c) => (
                  <button key={c} type="button" onClick={() => void ask(c)}>{c}</button>
                ))}
              </div>
            )}
          </div>

          <form className="signy__form" onSubmit={submit}>
            <label className="sr-only" htmlFor="signy-input">Nachricht an Signy</label>
            <textarea
              id="signy-input"
              ref={field}
              rows={1}
              value={input}
              maxLength={600}
              placeholder="Frag Signy …"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
            />
            <button type="submit" className="signy__send" aria-label="Senden" disabled={!input.trim()}>
              <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </form>
          <p className="signy__note">
            {cfg.signy?.endpoint ? 'KI-Antworten können Fehler enthalten. ' : ''}Persönliche Daten bitte nicht in den Chat. <a href="datenschutz.html">Datenschutz</a>
          </p>
        </section>
      )}

      {teaser && !open && (
        <div className="signy__teaser">
          <button type="button" className="signy__teaser-text" onClick={show}>Hi, ich bin Signy. Fragen zu deinem Projekt?</button>
          <button type="button" className="signy__teaser-close" aria-label="Hinweis schließen" onClick={() => { setTeaser(false); greeted.current = true; }}>
            <X size={12} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}

      <button
        ref={launcher}
        type="button"
        className="signy__launcher"
        aria-expanded={open}
        aria-label={open ? 'Chat mit Signy schließen' : 'Chat mit Signy öffnen'}
        onClick={() => (open ? hide() : show())}
      >
        <Avatar size={touch ? 'base' : 'md'} thinking={busy} grain={!touch} />
      </button>
    </div>
  );
}

export async function mountSigny(cfg: SignyConfig, track: Track = () => {}): Promise<void> {
  const host = document.querySelector<HTMLElement>('[data-signy]');
  if (!host || host.dataset.signyMounted) return;
  host.dataset.signyMounted = '';
  await Promise.all([loadCss(GLOW_CSS, 'data-glow-css'), loadCss(SIGNY_CSS)]);
  createRoot(host).render(<Signy cfg={cfg} track={track} />);
}
