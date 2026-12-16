import { Fragment, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import RiwiLogo from './RiwiLogo';
import { OFFICIAL, UI } from '../data/riwiContent';
import type { Locale } from '../types/analytics';

interface NavbarProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onStartTour: () => void;
  onNavigate: (id: string) => void;
}

/** Section navigation reserves 80px for the fixed header. */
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
    <header className="riwi-navbar fixed inset-x-0 top-0 z-40 h-20 w-full">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 lg:px-6">
        <a
          href="#inicio"
          onClick={(e) => navigate(e, 'inicio')}
          aria-label="RIWI — Inicio"
          className="shrink-0"
        >
          <RiwiLogo variant="white" size={28} />
        </a>

        <nav
          aria-label={locale === 'es' ? 'Navegación principal' : 'Main navigation'}
          className="hidden items-center gap-8 lg:flex xl:gap-5"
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
              className="whitespace-nowrap text-sm font-medium text-white transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4 lg:gap-6 xl:gap-8">
          <div className="hidden items-center gap-1.5 whitespace-nowrap text-xs font-medium text-violet-100 xl:flex">
            <MapPin className="w-4 h-4 text-violet-200 shrink-0" strokeWidth={1.75} />
            <span>{OFFICIAL.approaText}</span>
          </div>
          <span className="hidden h-4 w-px bg-white/25 xl:block" aria-hidden="true" />

          <div
            role="group"
            aria-label="Idioma / Language"
            className="flex items-center gap-1.5 whitespace-nowrap text-xs"
          >
            {(['es', 'en'] as Locale[]).map((code, index) => (
              <Fragment key={code}>
                {index > 0 && (
                  <span className="text-slate-300" aria-hidden="true">
                    /
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onLocaleChange(code)}
                  aria-pressed={locale === code}
                  className={`uppercase transition-colors ${
                    locale === code
                      ? 'font-bold text-violet-200'
                      : 'font-medium text-violet-100 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              </Fragment>
            ))}
          </div>
          <span className="hidden h-4 w-px bg-white/25 sm:block" aria-hidden="true" />

          <Link
            to="/admin"
            aria-label={t.navAdmin}
            className="hidden whitespace-nowrap text-xs font-medium text-violet-100 transition-colors hover:text-white sm:inline sm:text-sm"
          >
            {t.navAdmin}
          </Link>

          <button
            type="button"
            onClick={onStartTour}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#6B5CE7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5848D6]"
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
