import { UI } from '../data/riwiContent';
import { GRAPHICS_QUALITIES, type GraphicsQuality } from '../hooks/useGraphicsQuality';
import type { Locale } from '../types/analytics';

interface QualitySelectorProps {
  value: GraphicsQuality;
  onChange: (quality: GraphicsQuality) => void;
  locale: Locale;
  /** Colours for a light card (`light`) or for the dark panel over the game (`dark`). */
  tone?: 'light' | 'dark';
  /** Extra line under the advice, for example that changing it reloads the game. */
  note?: string;
}

/** Radio group to choose the graphics profile of the 3D experience, with the advice to lower it on problems. */
export default function QualitySelector({ value, onChange, locale, tone = 'light', note }: QualitySelectorProps) {
  const t = UI[locale];
  const labels: Record<GraphicsQuality, { name: string; hint: string }> = {
    high: { name: t.qualityHigh, hint: t.qualityHighHint },
    medium: { name: t.qualityMedium, hint: t.qualityMediumHint },
    low: { name: t.qualityLow, hint: t.qualityLowHint },
  };
  const dark = tone === 'dark';

  return (
    <fieldset>
      <legend className={`text-sm font-bold ${dark ? 'text-white' : 'text-[#1d2125]'}`}>{t.qualityTitle}</legend>
      <div role="radiogroup" aria-label={t.qualityTitle} className="mt-2 grid grid-cols-3 gap-2">
        {GRAPHICS_QUALITIES.map((quality) => {
          const selected = quality === value;
          return (
            <button
              key={quality}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(quality)}
              className={`flex min-h-[64px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition ${
                selected
                  ? 'border-[#6b5cff] bg-[#6b5cff] text-white shadow-[0_8px_20px_rgba(107,92,255,0.35)]'
                  : dark
                    ? 'border-white/25 bg-white/5 text-white hover:border-white/50'
                    : 'border-[#e2e3e7] bg-[#f8f9fa] text-[#1d2125] hover:border-[#6b5cff]/60'
              }`}
            >
              <span className="text-sm font-bold">{labels[quality].name}</span>
              <span className={`text-[11px] leading-snug ${selected ? 'text-white/85' : dark ? 'text-white/65' : 'text-[#697077]'}`}>
                {labels[quality].hint}
              </span>
            </button>
          );
        })}
      </div>
      <p className={`mt-2 text-xs leading-relaxed ${dark ? 'text-white/75' : 'text-[#697077]'}`}>
        {t.qualityAdvice}
        {note && ` ${note}`}
      </p>
    </fieldset>
  );
}
