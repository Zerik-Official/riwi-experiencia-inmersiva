import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import QualitySelector from './QualitySelector';
import RiwiLogo from './RiwiLogo';
import { UI } from '../data/riwiContent';
import { useGraphicsQuality } from '../hooks/useGraphicsQuality';
import type { Locale } from '../types/analytics';

interface ConsentModalProps {
  open: boolean;
  locale: Locale;
  onClose: () => void;
  onAccept: () => void;
}

/**
 * Consent dialog for Law 1581 of 2012, shown before entering the 3D experience.
 * It also lets the visitor choose the graphics quality the game starts with.
 * The enter button stays disabled until the consent checkbox is ticked.
 */
export default function ConsentModal({ open, locale, onClose, onAccept }: ConsentModalProps) {
  const [accepted, setAccepted] = useState(false);
  const { quality, setQuality, reload } = useGraphicsQuality();
  const t = UI[locale];

  useEffect(() => {
    if (!open) return;
    setAccepted(false);
    reload();
  }, [open, reload]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#171e4a]/60 backdrop-blur-sm sm:items-center sm:p-4"
      style={{ height: '100dvh' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[20px] border border-white/40 bg-white p-6 shadow-[0_24px_70px_rgba(23,30,74,0.35)] sm:rounded-[20px] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex">
          <RiwiLogo size={30} />
        </div>

        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#e1deff] text-[#6b5cff]">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <p className="text-[9px] font-extrabold tracking-[1.8px] text-[#6b5cff]">LEY 1581 DE 2012</p>
              <h2 id="consent-title" className="text-lg font-bold leading-tight text-[#1d2125]">
                {t.consentTitle}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#697077] transition hover:bg-[#f8f9fa] hover:text-[#1d2125]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#697077]">{t.consentIntro}</p>

        <ul className="mt-4 space-y-2">
          {t.consentBullets.map((b) => (
            <li key={b} className="flex gap-2.5 text-sm text-[#1d2125]/85">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#6b5cff]" />
              {b}
            </li>
          ))}
        </ul>

        <div className="mt-5">
          <QualitySelector value={quality} onChange={setQuality} locale={locale} />
        </div>

        <label className="mt-5 flex min-h-[44px] cursor-pointer items-start gap-3 rounded-2xl border border-[#e2e3e7] bg-[#f8f9fa] p-4 text-sm leading-relaxed text-[#1d2125]/90 transition hover:border-[#6b5cff]/60">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#6b5cff]"
          />
          {t.consentCheckbox}
        </label>

        <button
          type="button"
          disabled={!accepted}
          onClick={onAccept}
          className="mt-5 min-h-[52px] w-full rounded-full bg-[#6b5cff] text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(107,92,255,0.35)] transition hover:bg-[#5849eb] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          {t.consentEnter}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="mt-1 min-h-[44px] w-full rounded-full text-sm font-semibold text-[#697077] transition hover:text-[#1d2125]"
        >
          {t.consentCancel}
        </button>

        <p className="mt-2 text-center text-[11px] leading-relaxed text-[#697077]/80">
          {t.consentLegal}
        </p>
      </div>
    </div>
  );
}
