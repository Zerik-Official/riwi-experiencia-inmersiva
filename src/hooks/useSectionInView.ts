import { useEffect, useRef, useState } from 'react';

interface UseSectionInViewOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
  /** Muestra el bloque sin observer (uso exclusivo del Hero / primer pantallazo). */
  eager?: boolean;
}

/** Anima un bloque cuando entra en pantalla, una sola vez por defecto. */
export function useSectionInView<T extends HTMLElement = HTMLDivElement>({
  threshold = 0.12,
  rootMargin = '0px 0px -60px 0px',
  triggerOnce = true,
  eager = false,
}: UseSectionInViewOptions = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(eager);

  useEffect(() => {
    if (eager) {
      setInView(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    const initiallyVisible = rect.top < window.innerHeight && rect.bottom > 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (triggerOnce) observer.disconnect();
        } else if (!triggerOnce) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );

    // Doble frame: el navegador pinta primero opacity: 0 y después observa.
    let innerFrame = 0;
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => observer.observe(node));
    });

    // Red de seguridad: nada que estaba ya en pantalla puede quedar invisible.
    const fallback = initiallyVisible ? window.setTimeout(() => setInView(true), 2500) : undefined;

    return () => {
      cancelAnimationFrame(outerFrame);
      cancelAnimationFrame(innerFrame);
      if (fallback !== undefined) window.clearTimeout(fallback);
      observer.disconnect();
    };
  }, [threshold, rootMargin, triggerOnce, eager]);

  return { ref, inView };
}
