import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAutoSectionScrollOptions {
  /** Desactiva la interceptación (p. ej. GodotViewer o ConsentModal abiertos). */
  disabled?: boolean;
  /** Altura del header fijo que se descuenta del offsetTop de cada sección. */
  headerOffset?: number;
}

const COOLDOWN_MS = 750;
const WHEEL_THRESHOLD = 22;

/**
 * Controla la transición automática entre las secciones en escritorio (>= 768px)
 * sin CSS scroll-snap; en móvil (< 768px) deja el scroll táctil libre.
 */
export function useAutoSectionScroll(
  sectionIds: readonly string[],
  { disabled = false, headerOffset = 64 }: UseAutoSectionScrollOptions = {},
) {
  const [activeSection, setActiveSection] = useState(0);
  const activeIndexRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const cooldownRef = useRef(0);
  const disabledRef = useRef(disabled);
  const idsRef = useRef(sectionIds);
  const offsetRef = useRef(headerOffset);

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  useEffect(() => {
    idsRef.current = sectionIds;
  }, [sectionIds]);

  useEffect(() => {
    offsetRef.current = headerOffset;
  }, [headerOffset]);

  const shouldIgnoreTarget = (target: EventTarget | null): boolean => {
    const el = target as Element | null;
    if (!el) return false;

    const htmlEl = el as HTMLElement;
    if (htmlEl.tagName) {
      const tag = htmlEl.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || htmlEl.isContentEditable) {
        return true;
      }
    }

    // Ignorar eventos dentro del chat de IA (RiwiAiAssistant) o el carrusel de aliados
    if (el.closest?.('[data-riwi-assistant]') || el.closest?.('[role="region"]')) {
      return true;
    }

    return false;
  };

  const scrollToIndex = useCallback((index: number) => {
    const id = idsRef.current[index];
    if (!id) return;
    const targetElement = document.getElementById(id);
    if (!targetElement) return;

    if (cooldownRef.current) window.clearTimeout(cooldownRef.current);

    const targetTop = Math.max(0, targetElement.offsetTop - offsetRef.current);

    isAnimatingRef.current = true;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });

    activeIndexRef.current = index;
    setActiveSection(index);

    cooldownRef.current = window.setTimeout(() => {
      isAnimatingRef.current = false;
      cooldownRef.current = 0;
    }, COOLDOWN_MS);
  }, []);

  const scrollToSection = useCallback(
    (id: string) => {
      const idx = idsRef.current.indexOf(id);
      if (idx !== -1) {
        scrollToIndex(idx);
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        window.scrollTo({
          top: Math.max(0, el.offsetTop - offsetRef.current),
          behavior: 'smooth',
        });
      }
    },
    [scrollToIndex],
  );

  useEffect(() => {
    const syncActive = () => {
      if (isAnimatingRef.current) return;
      const probe = window.scrollY + offsetRef.current + 64;
      let next = 0;
      idsRef.current.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probe) next = i;
      });
      activeIndexRef.current = next;
      setActiveSection(next);
    };

    const stepDirection = (forward: boolean): number | null => {
      const ids = idsRef.current;
      const lastIndex = ids.length - 1;
      if (lastIndex < 0) return null;

      const current = activeIndexRef.current;

      // Si el usuario está desplazado más abajo de la última sección (p. ej. en el footer)
      // y sube, regresamos suavemente a la última sección (#aliados) en lugar de saltarla.
      if (!forward && current === lastIndex) {
        const lastEl = document.getElementById(ids[lastIndex]);
        if (lastEl) {
          const lastTop = Math.max(0, lastEl.offsetTop - offsetRef.current);
          if (window.scrollY > lastTop + 96) {
            return lastIndex;
          }
        }
      }

      const next = forward ? Math.min(current + 1, lastIndex) : Math.max(current - 1, 0);
      return next === current ? null : next;
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 768 || disabledRef.current) return;
      if (shouldIgnoreTarget(e.target)) return;
      if (Math.abs(e.deltaY) <= WHEEL_THRESHOLD) return;

      const next = stepDirection(e.deltaY > 0);
      if (next === null) return;

      e.preventDefault();
      if (isAnimatingRef.current) return;
      scrollToIndex(next);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 768 || disabledRef.current) return;
      if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key)) return;
      if (shouldIgnoreTarget(e.target)) return;

      const forward = e.key === 'ArrowDown' || e.key === 'PageDown';
      const next = stepDirection(forward);
      if (next === null) return;

      e.preventDefault();
      if (isAnimatingRef.current) return;
      scrollToIndex(next);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', syncActive, { passive: true });
    syncActive();

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', syncActive);
      if (cooldownRef.current) window.clearTimeout(cooldownRef.current);
    };
  }, [scrollToIndex]);

  return { activeSection, scrollToSection };
}
