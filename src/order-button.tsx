// Websign · React-Insel: animierter Bestell-Button „Projekt anfragen“ (components/ui/depot-order-button.tsx).
// Gebaut mit `npm run build` nach assets/js/order-button.js; React teilt sie sich über einen gemeinsamen Chunk
// (assets/js/chunks/) mit den anderen Inseln. Die Komponente bringt ihr eigenes CSS mit und nutzt kein Tailwind.
//
// Ablauf: Der Besucher drückt den Knopf. Die Insel fragt den Konfigurator (Ereignis „ws:order-check“ am Formular),
// ob alles ausgefüllt ist. Wenn nicht, bleibt der Knopf ruhig und der Konfigurator zeigt die Fehler. Wenn ja,
// fährt der Lieferwagen los und das Formular wird abgeschickt. Scheitert das Senden („ws:order-failed“), kehrt der
// Knopf ohne Animation zurück, damit er nicht „gesendet“ zeigt, obwohl nichts ankam.
//
// Markup in index.html:
//   <div class="order-button" data-order-button data-requires="…"><button class="btn btn--block" type="submit" form="config-form">Projekt anfragen</button></div>
// Der schlichte Knopf darin bleibt stehen, bis die Insel geladen ist (und für den Fall, dass sie nie lädt).
import { createRoot } from 'react-dom/client';
import { useEffect, useRef } from 'react';
import DepotOrderButton, { type DepotHandle } from '@/components/ui/depot-order-button';

function OrderButton({ form, label }: { form: HTMLFormElement; label: string }) {
  const depot = useRef<DepotHandle>(null);

  useEffect(() => {
    const onFailed = () => depot.current?.reset();
    form.addEventListener('ws:order-failed', onFailed);
    return () => form.removeEventListener('ws:order-failed', onFailed);
  }, [form]);

  return (
    <DepotOrderButton
      ref={depot}
      label={label}
      doneLabel="Anfrage gesendet"
      // Den Text zum Ergebnis spricht schon der Statusbereich des Konfigurators (role="status"); doppelt wäre zu viel.
      doneMessage=""
      busyLabel="Anfrage wird gesendet"
      busyMessage="Deine Anfrage wird gesendet …"
      restartLabel="neue Anfrage starten"
      onOrder={() => {
        const check = new CustomEvent('ws:order-check', { cancelable: true });
        form.dispatchEvent(check);
        if (check.defaultPrevented) return false;
        form.requestSubmit();
      }}
    />
  );
}

export function mountOrderButton(form: HTMLFormElement | ParentNode): void {
  const target = form as HTMLFormElement;
  document.querySelectorAll<HTMLElement>('[data-order-button]').forEach((el) => {
    if (el.dataset.orderMounted) return;
    el.dataset.orderMounted = '';
    const label = el.querySelector('button')?.textContent?.trim() || 'Projekt anfragen';
    createRoot(el).render(<OrderButton form={target} label={label} />);
  });
}
