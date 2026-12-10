import { useEffect, useRef, useState } from 'react';

interface Ally {
  name: string;
  src: string;
}

/**
 * Logos reales desde public/colaboradores (rutas públicas /colaboradores/...).
 * Los archivos *-fit.jpg son versiones recortadas (sin márgenes blancos) de los
 * originales, que se conservan intactos en la misma carpeta. Nota: el archivo
 * "23-Puerto-de-barranquilla..." contiene en realidad el logo de Ruta N Medellín
 * y "eeee.png" es un JPEG de MedellínJoven.com; el alt refleja la imagen real.
 */
const ALLIES: Ally[] = [
  {
    name: 'Alcaldía de Barranquilla',
    src: '/colaboradores/22-Alcaldia-de-barranquilla_Aliados-esrategicos_Riwi-fit.jpg',
  },
  {
    name: 'Ruta N Medellín',
    src: '/colaboradores/23-Puerto-de-barranquilla_Aliados-esrategicos_Riwi-fit.jpg',
  },
  {
    name: 'Cámara de Comercio de Barranquilla',
    src: '/colaboradores/26-Camara-de-comercio_Aliados-esrategicos_Riwi-fit.jpg',
  },
  {
    name: 'Medellín Joven',
    src: '/colaboradores/eeee-fit.jpg',
  },
  {
    name: 'Top Latin Talent',
    src: '/colaboradores/Top_Latin_Talent_logo_400px.png',
  },
];

/** Veces que se repite el bloque base en el track (5 logos × 4 = 20 elementos). */
const REPEAT = 4;
/** Velocidad de avance automático (px/segundo). */
const AUTO_SPEED = 40;

/** Envolvente modular: mantiene `value` siempre dentro de [0, width). */
function mod(value: number, width: number): number {
  if (width <= 0) return 0;
  return ((value % width) + width) % width;
}

interface AlliesCarouselProps {
  className?: string;
  label?: string;
}

/**
 * Carrusel infinito interactivo (sin librerías):
 * - El track repite el bloque de 5 logos 4 veces y se desplaza con
 *   requestAnimationFrame aplicando un wrapping modular sobre el ancho
 *   de un bloque base, por lo que nunca se ven huecos en blanco.
 * - El usuario puede arrastrarlo libremente (mouse o dedo, Pointer Events,
 *   touch-action: pan-y) y al soltar retoma el avance automático.
 */
export default function AlliesCarousel({ className = '', label }: AlliesCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);

  const widthRef = useRef(0);
  const posRef = useRef(0);
  const speedRef = useRef(0);
  const hoverRef = useRef(false);
  const dragRef = useRef<{ pointerId: number; startX: number; startPos: number } | null>(null);

  const [dragging, setDragging] = useState(false);
  const reducedMotionRef = useRef(false);

  /* Medir el ancho exacto de un bloque base (5 logos + gaps) */
  useEffect(() => {
    const el = firstSetRef.current;
    if (!el) return;
    const measure = () => {
      widthRef.current = el.offsetWidth;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  /* Bucle de avance automático (requestAnimationFrame) */
  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(now - last, 50);
      last = now;

      const paused = dragRef.current !== null || hoverRef.current || reducedMotionRef.current;
      const targetSpeed = paused ? 0 : AUTO_SPEED;
      // Aceleración/desaceleración suave hacia la velocidad objetivo
      speedRef.current += (targetSpeed - speedRef.current) * 0.08;

      // Mientras se arrastra, la posición la fija directamente el puntero
      if (dragRef.current === null && Math.abs(speedRef.current) > 0.01) {
        posRef.current = mod(posRef.current + (speedRef.current * dtMs) / 1000, widthRef.current);
      }

      const track = trackRef.current;
      if (track) {
        track.style.transform = `translate3d(${-posRef.current}px, 0, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) return;
    dragRef.current = { pointerId: e.pointerId, startX: e.clientX, startPos: posRef.current };
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* el arrastre sigue funcionando sin captura explícita */
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
    // Mover 1:1 con el puntero/dedo, en ambos sentidos, sin límites
    posRef.current = mod(drag.startPos - dx, widthRef.current);
    const track = trackRef.current;
    if (track) {
      track.style.transform = `translate3d(${-posRef.current}px, 0, 0)`;
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || e.pointerId !== dragRef.current.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* captura ya liberada */
    }
    // El avance automático se reanuda suavemente desde la nueva posición
  };

  return (
    <div
      className={`relative w-full select-none overflow-hidden touch-pan-y ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
      role="region"
      aria-label={label}
      style={{
        maskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
        if (dragRef.current) {
          dragRef.current = null;
          setDragging(false);
        }
      }}
    >
      <div ref={trackRef} className="flex w-max items-center will-change-transform">
        {Array.from({ length: REPEAT }, (_, copy) => (
          <div
            key={copy}
            ref={copy === 0 ? firstSetRef : undefined}
            className="flex shrink-0 items-center"
            aria-hidden={copy > 0}
          >
            {ALLIES.map((ally) => (
              <div
                key={ally.name}
                className="mx-7 flex h-14 shrink-0 items-center justify-center sm:mx-9"
                title={ally.name}
              >
                <img
                  src={ally.src}
                  alt={copy === 0 ? ally.name : ''}
                  loading="lazy"
                  draggable={false}
                  className="max-h-12 w-auto max-w-[160px] select-none object-contain opacity-70 grayscale transition duration-300 hover:scale-105 hover:opacity-100 hover:grayscale-0"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
