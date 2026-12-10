interface RiwiLogoProps {
  className?: string;
  /** Muestra el símbolo "<R>" en lugar del logotipo completo. */
  withWordmark?: boolean;
  /** 'ink' sobre fondo claro · 'white' sobre fondos oscuros (#0B0F24 / #131A38). */
  variant?: 'ink' | 'white';
  /** Alto CSS del logo (px o cualquier unidad CSS). Por defecto 32px. */
  size?: number | string;
}

const WORDMARK = {
  ink: '/assets/riwi-logo.png',
  white: '/assets/riwi-logo-white.png',
} as const;

const SYMBOL = {
  ink: '/favicon.png',
  white: '/assets/riwi-favicon-white.png',
} as const;

/** Logotipo oficial de RIWI servido desde public/assets (imagen real, no texto SVG). */
export default function RiwiLogo({
  className = '',
  withWordmark = true,
  variant = 'ink',
  size,
}: RiwiLogoProps) {
  const src = withWordmark ? WORDMARK[variant] : SYMBOL[variant];
  const hasCustomHeight = /\bh-/.test(className);
  const defaultHeightClass = size === undefined && !hasCustomHeight ? 'h-8' : '';

  return (
    <img
      src={src}
      alt="Logo RIWI"
      width={withWordmark ? 1920 : 512}
      height={withWordmark ? 541 : 512}
      className={`inline-block shrink-0 ${defaultHeightClass} w-auto max-w-full object-contain ${className}`.trim()}
      style={
        size === undefined
          ? undefined
          : { height: typeof size === 'number' ? `${size}px` : size, width: 'auto' }
      }
    />
  );
}
