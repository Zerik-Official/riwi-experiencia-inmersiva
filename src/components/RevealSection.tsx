import type { CSSProperties, ReactNode } from 'react';
import { useSectionInView } from '../hooks/useSectionInView';

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  /** Retraso en milisegundos para escalonar tarjetas hermanas. */
  delay?: number;
  /** Hero: visible desde el primer pintado, sin esperar al observer. */
  eager?: boolean;
}

/** Envoltorio de revelado: usa las clases explícitas .scroll-reveal / .is-visible. */
export default function RevealSection({
  children,
  className = '',
  delay = 0,
  eager = false,
}: RevealSectionProps) {
  const { ref, inView } = useSectionInView<HTMLDivElement>({ eager });

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${inView ? 'is-visible' : ''} ${className}`}
      style={delay ? ({ transitionDelay: `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
