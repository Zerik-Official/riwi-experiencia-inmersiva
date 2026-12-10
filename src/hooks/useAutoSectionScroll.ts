import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAutoSectionScrollOptions {
  /** Modal abierto: el stepper cede el control al scroll interno del modal. */
  disabled?: boolean;
  /** Altura del header fijo que se descuenta del offsetTop de cada sección. */
  headerOffset?: number;
}

const DURATION = 650;
const COOLDOWN = 750;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Avanza entre secciones con rueda/flechas en escritorio; en móvil deja el scroll libre. */
export function useAutoSectionScroll(
  sectionIds: readonly string[],
  { disabled = false, headerOffset = 64 }: UseAutoSectionScrollOptions = {},
) {
  const [activeSection, setActiveSection] = useState(0);
  const activeIndexRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const frameRef = useRef(0);
  const cooldownRef = useRef(0);
  const behaviorBackupRef = useRef<string | null>(null);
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

  const isEditable = (target: EventTarget | null) => {
    const el = target as HTMLElement | null;
    if (!el?.tagName) return false;
    const tag = el.tagName.toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  };

  // El carrusel de aliados es el único [role="region"] de la landing.
  const isCarousel = (target: EventTarget | null) =>
    Boolean((target as Element | null)?.closest?.('[role="region"]'));

  const scrollToIndex = useCallback((index: number) => {
    const id = idsRef.current[index];
    if (!id) return;
    const element = document.getElementById(id);
    if (!element) return;

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    if (cooldownRef.current) window.clearTimeout(cooldownRef.current);

    const root = document.documentElement;
    if (behaviorBackupRef.current === null) behaviorBackupRef.current = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';

    const restoreBehavior = () => {
      if (behaviorBackupRef.current === null) return;
      root.style.scrollBehavior = behaviorBackupRef.current;
      behaviorBackupRef.current = null;
    };

    const start = window.scrollY;
    const target = Math.max(0, element.offsetTop - offsetRef.current);
    if (Math.abs(target - start) < 2) {
      restoreBehavior();
      return;
    }

    isAnimatingRef.current = true;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / DURATION);
      window.scrollTo(0, start + (target - start) * easeInOutCubic(progress));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        frameRef.current = 0;
        restoreBehavior();
      }
    };
    frameRef.current = requestAnimationFrame(tick);

    cooldownRef.current = window.setTimeout(() => {
      isAnimatingRef.current = false;
      cooldownRef.current = 0;
    }, COOLDOWN);

    activeIndexRef.current = index;
    setActiveSection(index);
  }, []);

  const scrollToSection = useCallback(
    (id: string) => scrollToIndex(idsRef.current.indexOf(id)),
    [scrollToIndex],
  );

  useEffect(() => {
    const syncActive = () => {
      if (isAnimatingRef.current) return;
      const probe = window.scrollY + 96;
      let next = 0;
      idsRef.current.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.offsetTop - offsetRef.current <= probe) next = i;
      });
      activeIndexRef.current = next;
      setActiveSection(next);
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 768 || disabledRef.current) return;
      if (isEditable(e.target) || isCarousel(e.target)) return;
      if (Math.abs(e.deltaY) <= 25) return;

      const current = activeIndexRef.current;
      const next = e.deltaY > 0
        ? Math.min(current + 1, idsRef.current.length - 1)
        : Math.max(current - 1, 0);
      if (next === current) return;

      e.preventDefault();
      if (isAnimatingRef.current) return;
      scrollToIndex(next);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 768 || disabledRef.current) return;
      if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key)) return;
      if (isEditable(e.target) || isCarousel(e.target)) return;

      const current = activeIndexRef.current;
      const forward = e.key === 'ArrowDown' || e.key === 'PageDown';
      const next = forward
        ? Math.min(current + 1, idsRef.current.length - 1)
        : Math.max(current - 1, 0);
      if (next === current) return;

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
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (cooldownRef.current) window.clearTimeout(cooldownRef.current);
      if (behaviorBackupRef.current !== null) {
        document.documentElement.style.scrollBehavior = behaviorBackupRef.current;
        behaviorBackupRef.current = null;
      }
    };
  }, [scrollToIndex]);

  return { activeSection, scrollToSection };
}
