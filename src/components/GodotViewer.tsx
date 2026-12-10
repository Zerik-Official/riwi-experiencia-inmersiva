import { useEffect, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, Code2, Flag, X } from 'lucide-react';
import RiwiLogo from './RiwiLogo';
import { OFFICIAL, UI } from '../data/riwiContent';
import { buildGodotUrl, trackEvent } from '../services/api';
import type { Locale, UtmParams } from '../types/analytics';

interface GodotViewerProps {
  open: boolean;
  locale: Locale;
  utm: UtmParams;
  onClose: () => void;
}

const FOX_IMG = '/assets/figma/riwi-fox-astronaut.png';

/**
 * Visor 3D en pantalla completa con el HUD del diseño Figma
 * (live-tag superior, guide-card blanca con blur, chips WASD).
 * AISLAMIENTO: Godot corre únicamente dentro de <iframe> (public/godot/).
 */
export default function GodotViewer({ open, locale, utm, onClose }: GodotViewerProps) {
  const [showConversion, setShowConversion] = useState(false);
  const t = UI[locale];

  useEffect(() => {
    if (open) setShowConversion(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowConversion(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  const handleFinish = () => {
    void trackEvent({ type: 'tour_completed', at: new Date().toISOString(), utm });
    setShowConversion(true);
  };

  const handleExit = () => {
    void trackEvent({ type: 'tour_exited', at: new Date().toISOString(), utm });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#171e4a]"
      style={{ height: '100dvh' }}
      role="dialog"
      aria-modal="true"
      aria-label="Recorrido 3D RIWI Barranquilla"
    >
      {/* Topbar tipo Figma: live-tag izquierda, acciones derecha */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <div className="flex items-start justify-between gap-3 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-[#101521]/80 px-2.5 py-2 backdrop-blur-md">
              <RiwiLogo variant="white" className="scale-[0.82] origin-left" />
            </span>
            <span className="hidden items-center gap-2 rounded-md bg-[#101521]/70 px-2.5 py-2 text-[10px] font-bold tracking-[1px] text-white backdrop-blur-md sm:inline-flex">
              <span className="animate-live-dot h-1.5 w-1.5 rounded-full bg-[#6b5cff] shadow-[0_0_8px_#6b5cff]" aria-hidden="true" />
              {t.hudLive.toUpperCase()}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#6b5cff] px-4 text-[13px] font-bold text-white shadow-[0_10px_24px_rgba(107,92,255,0.45)] transition hover:bg-[#5849eb]"
            >
              <Flag className="h-4 w-4" />
              {t.hudFinish}
            </button>
            <button
              type="button"
              onClick={handleExit}
              aria-label={t.hudExit}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-white/30 bg-[#101521]/70 px-3 text-[13px] font-bold text-white backdrop-blur-md transition hover:bg-[#101521]/90"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">{t.hudExit}</span>
            </button>
          </div>
        </div>
      </div>

      <iframe
        key={buildGodotUrl(utm)}
        src={buildGodotUrl(utm)}
        title="Experiencia Inmersiva 3D — Sede RIWI Barranquilla (Godot)"
        className="h-full w-full flex-1 border-0"
        allow="autoplay; fullscreen; gamepad; xr-spatial-tracking"
        allowFullScreen
      />

      {/* Guide-card blanca inferior (Figma) con Riwito */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-4 sm:p-5">
        <div className="flex max-w-[400px] items-center gap-3 rounded-xl bg-white/95 p-3 shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-md">
          <span className="h-[52px] w-[52px] shrink-0 overflow-hidden rounded-lg bg-[#e4ecff]">
            <img src={FOX_IMG} alt="" className="h-full w-full object-cover" />
          </span>
          <div className="min-w-0">
            <p className="text-[8px] font-extrabold tracking-[0.8px] text-[#6b5cff]">
              {t.hudLive.toUpperCase()}
            </p>
            <p className="truncate text-[13px] font-bold text-[#151821]">{t.welcomeTitle.replace('¡Hola, soy ', '').replace('!', '')}</p>
            <p className="text-[11px] leading-snug text-[#787c85]">{t.hudGuide}</p>
          </div>
        </div>

        <div className="hidden items-end gap-1 md:flex" aria-hidden="true">
          {['W', 'A', 'S', 'D'].map((k) => (
            <span
              key={k}
              className="grid h-7 w-7 place-items-center rounded border border-white/40 bg-[#111725]/75 text-[10px] font-bold text-white backdrop-blur-md"
            >
              {k}
            </span>
          ))}
          <span className="mb-1 ml-1.5 text-[8px] font-bold tracking-[1px] text-white/70">{t.wasdHint}</span>
        </div>
      </div>

      {/* Modal de conversión al finalizar */}
      {showConversion && (
        <div className="absolute inset-0 z-30 flex items-end justify-center bg-[#171e4a]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="animate-fade-up max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[20px] border border-white/40 bg-white p-6 sm:rounded-[20px] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <span className="h-[52px] w-[52px] shrink-0 overflow-hidden rounded-xl bg-[#e4ecff]">
                <img src={FOX_IMG} alt="" className="h-full w-full object-cover" />
              </span>
              <button
                type="button"
                onClick={() => setShowConversion(false)}
                aria-label="Cerrar"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#697077] transition hover:bg-[#f8f9fa] hover:text-[#1d2125]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h2 className="mt-4 text-xl font-bold leading-tight tracking-[-0.02em] text-[#1d2125] sm:text-2xl">
              {t.conversionTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#697077]">{t.conversionSubtitle}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <a
                href={OFFICIAL.riwiUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => void trackEvent({ type: 'cta_coder_clicked', at: new Date().toISOString(), utm })}
                className="group rounded-2xl bg-[#6b5cff] p-5 text-white shadow-[0_14px_34px_rgba(107,92,255,0.4)] transition hover:-translate-y-0.5 hover:bg-[#5849eb]"
              >
                <Code2 className="h-8 w-8" />
                <h3 className="mt-3 flex items-center gap-1.5 text-lg font-bold">
                  {t.ctaCoder}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/85">{t.ctaCoderText}</p>
              </a>

              <a
                href={OFFICIAL.riwiUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => void trackEvent({ type: 'cta_business_clicked', at: new Date().toISOString(), utm })}
                className="group rounded-2xl border border-[#6b5cff]/40 bg-[#e1deff]/50 p-5 transition hover:-translate-y-0.5 hover:bg-[#e1deff]"
              >
                <BriefcaseBusiness className="h-8 w-8 text-[#6b5cff]" />
                <h3 className="mt-3 flex items-center gap-1.5 text-lg font-bold text-[#1d2125]">
                  {t.ctaBusiness}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#697077]">{t.ctaBusinessText}</p>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShowConversion(false)}
              className="mt-4 min-h-[48px] w-full rounded-full border border-[#dee2e6] text-sm font-bold text-[#1d2125] transition hover:border-[#6b5cff] hover:text-[#6b5cff]"
            >
              {t.conversionContinue}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
