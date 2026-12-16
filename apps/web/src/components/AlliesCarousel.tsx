import { useEffect, useRef, useState } from 'react';

interface Ally {
  name: string;
  src: string;
}

/** Existing partner logos, including cropped variants for consistent framing. */
const ALLIES: Ally[] = [
  {
    name: 'Alcaldía de Barranquilla',
    src: 'colaboradores/22-Alcaldia-de-barranquilla_Aliados-esrategicos_Riwi-fit.jpg',
  },
  {
    name: 'Ruta N Medellín',
    src: 'colaboradores/23-Puerto-de-barranquilla_Aliados-esrategicos_Riwi-fit.jpg',
  },
  {
    name: 'Cámara de Comercio de Barranquilla',
    src: 'colaboradores/26-Camara-de-comercio_Aliados-esrategicos_Riwi-fit.jpg',
  },
  {
    name: 'Medellín Joven',
    src: 'colaboradores/eeee-fit.jpg',
  },
  {
    name: 'Top Latin Talent',
    src: 'colaboradores/Top_Latin_Talent_logo_400px.png',
  },
];

/** Number of copies of the five-logo set in the track. */
const REPEAT = 4;
/** Automatic scroll speed in pixels per second. */
const AUTO_SPEED = 40;

/** Wrap a position into the width of one logo set. */
function mod(value: number, width: number): number {
  if (width <= 0) return 0;
  return ((value % width) + width) % width;
}

interface AlliesCarouselProps {
  className?: string;
  label?: string;
}

/** Infinite logo track with pointer dragging and autoplay that pauses on hover. */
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

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(now - last, 50);
      last = now;

      const paused = dragRef.current !== null || hoverRef.current || reducedMotionRef.current;
      const targetSpeed = paused ? 0 : AUTO_SPEED;
      speedRef.current += (targetSpeed - speedRef.current) * 0.08;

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
      /* Dragging can continue without pointer capture. */
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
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
            className="flex shrink-0 items-center py-3"
            aria-hidden={copy > 0}
          >
            {ALLIES.map((ally) => (
              <div
                key={ally.name}
                className="group mx-2 flex h-20 w-40 shrink-0 items-center justify-center rounded-2xl bg-white px-3 py-2 shadow-[0_6px_18px_rgba(66,44,126,0.13)] ring-1 ring-[#6B5CE7]/10 sm:mx-3 sm:h-24 sm:w-52 sm:px-4 lg:h-28 lg:w-56"
                title={ally.name}
              >
                <img
                  src={`${import.meta.env.BASE_URL}${ally.src}`}
                  alt={copy === 0 ? ally.name : ''}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full select-none object-contain grayscale transition-[filter] duration-300 group-hover:grayscale-0 motion-reduce:transition-none"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
