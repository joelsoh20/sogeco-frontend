import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Dialogues ouverts (tiroirs et modales), du plus ancien au plus recent : Echap ne ferme que le dernier. */
const openStack: symbol[] = [];

/**
 * Comportement de dialogue modal, partage par `Drawer` et `Modal` : focus place dans le panneau a
 * l'ouverture, Tab qui reste dans le panneau, Echap qui ferme le dialogue du dessus, focus rendu
 * a l'element d'origine a la fermeture.
 */
export function useDialogBehavior(panel: RefObject<HTMLDivElement>, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const token = Symbol('dialog');
    openStack.push(token);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    // Le champ qu'un formulaire a deja focalise (autoFocus) est conserve ; sinon, le premier element.
    if (!el.contains(document.activeElement)) {
      (el.querySelector<HTMLElement>(FOCUSABLE) ?? el).focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (openStack[openStack.length - 1] !== token) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null);
      if (items.length === 0) { e.preventDefault(); el.focus(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      const i = openStack.indexOf(token);
      if (i >= 0) openStack.splice(i, 1);
      previouslyFocused?.focus?.();
    };
  }, [panel]);
}
