import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, MapPin } from 'lucide-react';
import RiwiLogo from './RiwiLogo';
import { OFFICIAL, UI } from '../data/riwiContent';
import type { Locale } from '../types/analytics';

interface NavbarProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onStartTour: () => void;
  onNavigate: (id: string) => void;
}

/** Header fijo de 64px: el stepper descuenta esta altura al calcular el destino. */
export default function Navbar({
  locale,
  onLocaleChange,
  onStartTour,
  onNavigate,
}: NavbarProps) {
  const t = UI[locale];

  const navigate = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    onNavigate(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-16 w-full bg-white shadow-[0_1px_0_0_rgba(226,232,240,0.9)]">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-[6vw]">
        <a
          href="#inicio"
          onClick={(e) => navigate(e, 'inicio')}
          aria-label="RIWI — Inicio"
          className="shrink-0"
        >
          <RiwiLogo size={28} />
        </a>

        <nav
          aria-label={locale === 'es' ? 'Navegación principal' : 'Main navigation'}
          className="hidden items-center gap-[clamp(16px,2.4vw,36px)] lg:flex"
        >
          {[
            { id: 'pilares', label: t.navWhat },
            { id: 'recorrido', label: t.navTour },
            { id: 'espacios', label: t.navTraining },
            { id: 'aliados', label: t.navPartners },
          ].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => navigate(e, item.id)}
              className="text-[13px] font-medium text-[#475569] transition hover:text-[#6B5CE7]"
            >
              {item.label}
            </a>
          ))}
          <span className="hidden items-center gap-1.5 rounded-full bg-[#F6F5FF] px-3 py-1.5 text-[11px] font-medium text-[#131A38] xl:inline-flex">
            <MapPin strokeWidth={1.5} className="h-3.5 w-3.5 text-[#6B5CE7]" />
            {OFFICIAL.approaText}
          </span>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label="Idioma / Language"
            className="flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1 text-[11px] font-bold"
          >
            {(['es', 'en'] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onLocaleChange(code)}
                aria-pressed={locale === code}
                className={`flex min-h-[36px] items-center rounded-full px-3 uppercase transition ${
                  locale === code
                    ? 'bg-[#6B5CE7] text-white'
                    : 'text-[#64748B] hover:text-[#131A38]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <Link
            to="/admin"
            aria-label={t.navAdmin}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E2E8F0] px-3 text-xs font-medium text-[#475569] transition hover:border-[#6B5CE7] hover:text-[#6B5CE7]"
          >
            <BarChart3 strokeWidth={1.5} className="h-4 w-4" />
            <span className="hidden sm:inline">{t.navAdmin}</span>
          </Link>

          <button
            type="button"
            onClick={onStartTour}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#6B5CE7] px-4 text-[13px] font-semibold text-white transition hover:bg-[#5B4CD6]"
          >
            <span className="hidden sm:inline">{t.navStart}</span>
            <span className="sm:hidden">3D</span>
            <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
