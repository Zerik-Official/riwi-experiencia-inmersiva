import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Globe, MapPin, Play, ShieldCheck, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import ConsentModal from '../components/ConsentModal';
import GodotViewer from '../components/GodotViewer';
import SpacePreviewGrid from '../components/SpacePreviewGrid';
import AlliesCarousel from '../components/AlliesCarousel';
import RiwiLogo from '../components/RiwiLogo';
import RevealSection from '../components/RevealSection';
import { useAutoSectionScroll } from '../hooks/useAutoSectionScroll';
import { OFFICIAL, PILLARS, UI, type RoomContent } from '../data/riwiContent';
import { getStoredUtm, trackEvent } from '../services/api';
import type { Locale } from '../types/analytics';

const FOX_IMG = '/assets/figma/riwi-fox-astronaut.png';

const PILLAR_ICONS = { code: Code2, globe: Globe, users: Users } as const;

const SECTION_IDS = ['inicio', 'pilares', 'recorrido', 'espacios', 'aliados', 'footer'] as const;

const SECTION_LABELS = ['Inicio', 'Pilares', 'Recorrido', 'Espacios', 'Aliados', 'Footer'] as const;

const SECTION_CLASS =
  'flex min-h-[calc(100vh-4rem)] w-full flex-col justify-center px-4 py-10 sm:px-10 md:py-20 lg:px-[6vw] lg:py-24';

export default function HomePage() {
  const [locale, setLocale] = useState<Locale>('es');
  const [consentOpen, setConsentOpen] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [pendingRoom, setPendingRoom] = useState<RoomContent | null>(null);

  const utm = useMemo(() => getStoredUtm(), []);
  const t = UI[locale];

  const { activeSection, scrollToSection } = useAutoSectionScroll(SECTION_IDS, {
    disabled: consentOpen || viewerOpen,
  });

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const goToSection = scrollToSection;

  const openConsent = (room: RoomContent | null) => {
    setPendingRoom(room);
    setConsentOpen(true);
  };

  const acceptConsent = () => {
    setConsentOpen(false);
    void trackEvent({
      type: 'consent_accepted',
      at: new Date().toISOString(),
      utm,
      roomId: pendingRoom?.id,
    });
    void trackEvent({
      type: 'tour_started',
      at: new Date().toISOString(),
      utm,
      roomId: pendingRoom?.id,
    });
    setViewerOpen(true);
  };

  const stats = [
    { value: '100%', label: t.stat1Label },
    { value: '3', label: t.stat2Label },
    { value: '∞', label: t.stat3Label },
  ];

  return (
    <>
      <Navbar
        locale={locale}
        onLocaleChange={setLocale}
        onStartTour={() => openConsent(null)}
        onNavigate={goToSection}
      />

      <main className="w-full overflow-x-clip bg-white pb-16 text-[#131A38] pt-16 md:pb-0">
        {/* ================= 1 — HERO ================= */}
        <section
          id="inicio"
          className={`${SECTION_CLASS} border-b border-slate-200/80 bg-white bg-[radial-gradient(ellipse_at_top_right,_rgba(107,92,231,0.10),_transparent_60%)]`}
        >
          <RevealSection eager className="mx-auto w-full max-w-7xl">
            <div className="grid items-center gap-6 md:gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <RiwiLogo size={28} className="mr-1 shrink-0" />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#475569]">
                    <MapPin strokeWidth={1.5} className="h-3.5 w-3.5 text-[#6B5CE7]" />
                    Sede Barranquilla<span className="hidden sm:inline"> · Calle 40 #46-223</span>
                  </span>
                </div>

                <span className="mt-5 block text-[10px] font-semibold tracking-[1.6px] text-[#6B5CE7] sm:mt-8 sm:text-[11px] sm:tracking-[1.8px]">
                  {t.heroEyebrow}
                </span>
                <h1 className="mt-2 text-[34px] font-bold leading-[1.03] tracking-[-0.04em] text-[#131A38] sm:mt-3 sm:text-[58px] lg:text-[clamp(46px,4.6vw,68px)]">
                  {t.heroTitle} <em className="not-italic text-[#6B5CE7]">{t.heroTitleAccent}</em>
                </h1>
                <p className="mt-3 line-clamp-2 max-w-[520px] text-[13px] leading-relaxed text-[#475569] sm:mt-5 sm:line-clamp-none sm:text-[15px]">
                  {t.heroPara}
                </p>

                <div className="mt-4 hidden flex-wrap gap-2 sm:flex">
                  {t.heroChips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full bg-[#F6F5FF] px-3 py-1.5 text-[11px] font-medium text-[#6B5CE7]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => openConsent(null)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#6B5CE7] px-5 text-[13px] font-semibold text-white transition hover:bg-[#5B4CD6] sm:min-h-[48px] sm:px-6 sm:text-[14px]"
                  >
                    <Play strokeWidth={1.5} className="h-4 w-4" />
                    {t.ctaStart}
                    <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToSection('espacios')}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#E2E8F0] px-5 text-[13px] font-medium text-[#131A38] transition hover:border-[#6B5CE7] hover:text-[#6B5CE7] sm:min-h-[48px] sm:px-6 sm:text-[14px]"
                  >
                    {t.heroExplore}
                    <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-4 hidden items-center gap-1.5 text-[11px] text-[#64748B] sm:flex">
                  <ShieldCheck strokeWidth={1.5} className="h-4 w-4 shrink-0 text-[#6B5CE7]" />
                  {locale === 'es'
                    ? 'Datos anónimos · Ley 1581 de 2012'
                    : 'Anonymous data · Law 1581 of 2012'}
                </p>
              </div>

              <div className="overflow-hidden rounded-3xl bg-[#F6F5FF] p-4 sm:p-8">
                <img
                  src={FOX_IMG}
                  alt={
                    locale === 'es'
                      ? 'Zorro astronauta, mascota de RIWI'
                      : 'Astronaut fox, RIWI mascot'
                  }
                  className="mx-auto max-h-[150px] w-auto object-contain sm:max-h-none sm:w-full sm:max-w-[360px]"
                />
                <div className="mt-3 hidden items-center gap-3 rounded-2xl bg-white p-4 sm:flex">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F5FF]">
                    <Play strokeWidth={1.5} className="h-5 w-5 text-[#6B5CE7]" />
                  </span>
                  <div>
                    <b className="block text-[13px] font-bold text-[#131A38]">
                      {locale === 'es' ? 'Riwito te guía' : 'Riwito is your guide'}
                    </b>
                    <small className="mt-0.5 block text-[11px] text-[#475569]">
                      {locale === 'es'
                        ? 'Conoce la sede en 4 a 6 minutos'
                        : 'Discover the campus in 4 to 6 minutes'}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ================= 2 — LO QUE NOS MUEVE ================= */}
        <section
          id="pilares"
          className="flex min-h-[calc(100vh-4rem)] w-full flex-col justify-center border-b border-slate-200/80 bg-[#F8FAFC] px-4 py-10 sm:px-10 md:py-20 lg:px-[6vw] lg:py-24"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 py-12 md:py-20 lg:grid-cols-12 lg:gap-14">
            <RevealSection className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F6F5FF] px-3.5 py-1 text-xs font-bold tracking-wider text-[#6B5CE7] uppercase">
                <span className="h-2 w-2 rounded-full bg-[#6B5CE7]" aria-hidden="true" />
                {t.introKicker}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-tight text-[#131A38] sm:text-4xl lg:text-[42px]">
                {t.introTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#475569]">{t.introText}</p>

              <div className="mt-8 grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-100 pt-6">
                <div className="pr-4 text-left">
                  <strong className="block text-2xl font-extrabold text-[#6B5CE7] sm:text-3xl">
                    {stats[0].value}
                  </strong>
                  <span className="mt-1 block text-xs leading-snug text-[#475569]">
                    {stats[0].label}
                  </span>
                </div>
                <div className="px-4 text-left">
                  <strong className="block text-2xl font-extrabold text-[#6B5CE7] sm:text-3xl">
                    {stats[1].value}
                  </strong>
                  <span className="mt-1 block text-xs leading-snug text-[#475569]">
                    {stats[1].label}
                  </span>
                </div>
                <div className="pl-4 text-left">
                  <strong className="block text-2xl font-extrabold text-[#6B5CE7] sm:text-3xl">
                    {stats[2].value}
                  </strong>
                  <span className="mt-1 block text-xs leading-snug text-[#475569]">
                    {stats[2].label}
                  </span>
                </div>
              </div>
            </RevealSection>

            <div className="divide-y divide-slate-100 lg:col-span-7">
              {PILLARS.map((pillar, i) => {
                const Icon = PILLAR_ICONS[pillar.iconKey];
                return (
                  <RevealSection
                    key={pillar.title.es}
                    delay={i * 100}
                    className="py-6 first:pt-0 last:pb-0"
                  >
                    <div className="group flex flex-col justify-between gap-4 transition-colors sm:flex-row sm:items-center">
                      <div className="flex items-center gap-4">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F6F5FF] text-[#6B5CE7] transition-colors duration-300 group-hover:bg-[#6B5CE7] group-hover:text-white sm:h-14 sm:w-14">
                          <Icon strokeWidth={1.5} className="h-7 w-7" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[#131A38] sm:text-lg">
                            <span className="mr-1.5 text-[#6B5CE7]">0{i + 1}.</span>
                            {pillar.title[locale]}
                          </h3>
                          <p className="mt-1 text-sm text-[#475569]">
                            {pillar.description[locale]}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToSection('espacios')}
                        className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#6B5CE7] transition-transform group-hover:translate-x-1"
                      >
                        {t.pillarsLink}
                        <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                      </button>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 3 — ENTRA. EXPLORA. IMAGINA TU FUTURO. ================= */}
        <section id="recorrido" className={`${SECTION_CLASS} border-b border-slate-200/80 bg-white`}>
          <RevealSection className="mx-auto w-full max-w-7xl">
            <div className="text-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F6F5FF] px-3 py-1.5 text-[10px] font-semibold text-[#6B5CE7] sm:px-4 sm:text-[11px]">
                {t.tourBadge} <b className="text-[13px] leading-none">•</b> {t.tourBadgeBold}
              </span>
              <h2 className="mt-4 text-[28px] font-bold leading-[1.05] tracking-[-0.04em] text-[#131A38] sm:mt-5 sm:text-[52px]">
                {t.tourTitleA}
                <br />
                <em className="not-italic text-[#6B5CE7]">{t.tourTitleEm}</em>
              </h2>
              <p className="mx-auto mt-3 max-w-[520px] text-[12px] leading-relaxed text-[#475569] sm:mt-4 sm:text-[14px]">
                {locale === 'es'
                  ? 'Explora la sede desde adentro, sin instalar aplicaciones.'
                  : 'Explore the campus from the inside, no apps to install.'}
              </p>
            </div>

            <div
              className="mx-auto mt-6 max-w-5xl overflow-hidden rounded-3xl border border-slate-200 p-2 shadow-[0_24px_70px_rgba(19,26,56,0.10)] sm:mt-12 sm:p-3"
              style={{ background: 'linear-gradient(135deg, #F6F5FF 0%, #FFFFFF 55%, #EEECFF 100%)' }}
            >
              <div
                className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-[20px] sm:min-h-[420px]"
                style={{ background: 'linear-gradient(135deg, #EEEBFF 0%, #F8FAFC 75%)' }}
              >
                <div
                  className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full border border-[#6B5CE7]/15"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -bottom-24 -right-10 h-80 w-80 rounded-full border border-[#6B5CE7]/10"
                  aria-hidden="true"
                />

                <img
                  src={FOX_IMG}
                  alt={
                    locale === 'es'
                      ? 'Vista previa del recorrido 3D con el Zorro Astronauta'
                      : '3D tour preview with the Astronaut Fox'
                  }
                  className="relative z-[1] w-[min(70%,320px)] object-contain sm:w-[min(80%,460px)]"
                />

                <button
                  type="button"
                  onClick={() => openConsent(null)}
                  className="absolute left-1/2 top-1/2 z-[3] inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-[#6B5CE7] px-5 py-3 text-[13px] font-semibold text-white shadow-[0_16px_40px_rgba(107,92,255,0.35)] transition hover:bg-[#5B4CD6] sm:gap-3 sm:px-7 sm:py-4 sm:text-[15px]"
                >
                  <Play strokeWidth={1.5} className="h-4 w-4 sm:h-5 sm:w-5" />
                  {t.openTour3d}
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </button>

                <div className="absolute inset-x-2 bottom-2 z-[2] hidden items-center justify-between gap-3 rounded-2xl bg-white/90 px-4 py-3 backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:flex">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F5FF]">
                      <Code2 strokeWidth={1.5} className="h-5 w-5 text-[#6B5CE7]" />
                    </span>
                    <div className="text-left">
                      <b className="block text-[13px] font-bold text-[#131A38]">
                        {locale === 'es' ? 'Vista previa del recorrido' : 'Tour preview'}
                      </b>
                      <small className="mt-0.5 block text-[11px] text-[#475569]">
                        6 {locale === 'es' ? 'espacios' : 'spaces'} · 4–6 min · Godot Web 3D
                      </small>
                    </div>
                  </div>
                  <div className="hidden items-center gap-1 md:flex" aria-hidden="true">
                    {['W', 'A', 'S', 'D'].map((k) => (
                      <span
                        key={k}
                        className="grid h-7 w-7 place-items-center rounded-md border border-slate-200 bg-white text-[10px] font-bold text-[#475569]"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ================= 4 — ESPACIOS DE LA SEDE ================= */}
        <section id="espacios" className={`${SECTION_CLASS} border-b border-slate-200/80 bg-[#F6F5FF]/70`}>
          <RevealSection className="mx-auto w-full max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
              <div>
                <span className="text-[11px] font-semibold tracking-[1.8px] text-[#6B5CE7]">
                  {t.spacesKicker}
                </span>
                <h2 className="mt-2 text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-[#131A38] sm:text-[40px]">
                  {t.spacesTitle}
                </h2>
              </div>
              <p className="max-w-[430px] text-[12px] leading-relaxed text-[#475569] sm:text-[13px]">
                {t.spacesSubtitle}
              </p>
            </div>

            <div className="mt-6 sm:mt-10">
              <SpacePreviewGrid locale={locale} onSelectRoom={(room) => openConsent(room)} />
            </div>
          </RevealSection>
        </section>

        {/* ================= 5 — ALIADOS + CONVERSIÓN ================= */}
        <section id="aliados" className={`${SECTION_CLASS} bg-white`}>
          <RevealSection className="mx-auto w-full max-w-7xl">
            <div className="text-center">
              <span className="text-[11px] font-semibold tracking-[1.8px] text-[#6B5CE7]">
                RIWI · BARRANQUILLA
              </span>
              <h2 className="mt-2 text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[#131A38] sm:text-[38px]">
                {t.partnersLabel}
              </h2>
            </div>

            <AlliesCarousel className="mt-8 sm:mt-10" label={t.partnersLabel} />

            <div className="mt-8 grid gap-3 sm:mt-14 sm:gap-4 md:grid-cols-2">
              <a
                href={OFFICIAL.riwiUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void trackEvent({ type: 'cta_coder_clicked', at: new Date().toISOString(), utm })}
                className="group rounded-2xl border border-[#E2E8F0] bg-white p-4 transition hover:border-[#6B5CE7] md:p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-[16px] font-bold text-[#131A38] md:text-[17px]">{t.ctaCoder}</h3>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-[#475569]">
                      {t.ctaCoderText}
                    </p>
                  </div>
                  <ArrowRight
                    strokeWidth={1.5}
                    className="h-5 w-5 shrink-0 text-[#6B5CE7] transition group-hover:translate-x-1"
                  />
                </div>
              </a>
              <a
                href={OFFICIAL.riwiUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void trackEvent({ type: 'cta_business_clicked', at: new Date().toISOString(), utm })}
                className="group rounded-2xl border border-[#E2E8F0] bg-white p-4 transition hover:border-[#6B5CE7] md:p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-[16px] font-bold text-[#131A38] md:text-[17px]">{t.ctaBusiness}</h3>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-[#475569]">
                      {t.ctaBusinessText}
                    </p>
                  </div>
                  <ArrowRight
                    strokeWidth={1.5}
                    className="h-5 w-5 shrink-0 text-[#6B5CE7] transition group-hover:translate-x-1"
                  />
                </div>
              </a>
            </div>
          </RevealSection>
        </section>
      </main>

      {/* ================= FOOTER INSTITUCIONAL ================= */}
      <footer
        id="footer"
        className="flex min-h-[calc(100vh-4rem)] w-full flex-col justify-center bg-[#131A38] pb-16 text-white md:pb-0"
      >
        <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-10 sm:py-12 lg:px-[6vw]">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <RiwiLogo variant="white" />
              <p className="mt-4 max-w-[260px] text-[13px] leading-relaxed text-slate-300">
                {OFFICIAL.tagline}
              </p>
              <span className="mt-4 inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-200">
                Sede Barranquilla
              </span>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-[1.4px] text-white">
                Explora la Sede
              </h3>
              <ul className="mt-4 space-y-2.5">
                {[
                  { id: 'inicio', label: locale === 'es' ? 'Inicio' : 'Home' },
                  { id: 'pilares', label: locale === 'es' ? 'Pilares' : 'Pillars' },
                  { id: 'recorrido', label: locale === 'es' ? 'Ventana 3D' : '3D window' },
                  { id: 'espacios', label: locale === 'es' ? '6 paradas' : '6 spaces' },
                ].map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        goToSection(item.id);
                      }}
                      className="text-[13px] text-slate-300 transition hover:text-white"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-[1.4px] text-white">
                Conecta con RIWI
              </h3>
              <ul className="mt-4 space-y-3">
                <li>
                  <a href={OFFICIAL.riwiUrl} target="_blank" rel="noopener noreferrer" className="group block">
                    <b className="block text-[13px] font-semibold text-white transition group-hover:text-[#AAA2FF]">
                      Quiero ser Coder
                    </b>
                    <small className="block text-[11px] text-slate-400">Becas 100% condonables</small>
                  </a>
                </li>
                <li>
                  <a href={OFFICIAL.riwiUrl} target="_blank" rel="noopener noreferrer" className="group block">
                    <b className="block text-[13px] font-semibold text-white transition group-hover:text-[#AAA2FF]">
                      Busco talento Tech
                    </b>
                    <small className="block text-[11px] text-slate-400">Empresas</small>
                  </a>
                </li>
                <li>
                  <a href={OFFICIAL.riwiUrl} target="_blank" rel="noopener noreferrer" className="group block">
                    <b className="block text-[13px] font-semibold text-white transition group-hover:text-[#AAA2FF]">
                      Coworking
                    </b>
                    <small className="block text-[11px] text-slate-400">Espacios en la sede</small>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-[1.4px] text-white">
                Ubicación y Legal
              </h3>
              <p className="mt-4 text-[13px] leading-relaxed text-slate-300">
                Calle 40 #46-223, Barranquilla, Atlántico
              </p>
              <div className="mt-3 flex flex-col items-start gap-2">
                <a
                  href={OFFICIAL.riwiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] leading-relaxed text-slate-300 underline-offset-4 transition hover:text-white hover:underline"
                >
                  Política de Tratamiento de Datos (Ley 1581 de 2012)
                </a>
                <button
                  type="button"
                  onClick={() => openConsent(null)}
                  className="text-[12px] text-slate-300 transition hover:text-white"
                >
                  {t.footerConsent}
                </button>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 transition hover:text-white"
                >
                  Panel interno /admin
                  <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
            <span>© 2026 RIWI. Todos los derechos reservados.</span>
            <span>Experiencia Inmersiva Web 3D</span>
          </div>
        </div>
      </footer>

      <nav
        aria-label="Navegación por secciones"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2.5 lg:flex"
      >
        {SECTION_IDS.map((id, i) => (
          <div key={id} className="group relative flex items-center justify-end">
            <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-md bg-[#131A38] px-2.5 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
              {SECTION_LABELS[i]}
            </span>
            <button
              type="button"
              onClick={() => goToSection(id)}
              aria-label={SECTION_LABELS[i]}
              aria-current={activeSection === i ? 'step' : undefined}
              className={`transition-all duration-300 ${
                activeSection === i
                  ? 'h-6 w-2 rounded-full bg-[#6B5CE7]'
                  : 'h-2 w-2 rounded-full bg-slate-300 hover:bg-[#6B5CE7]/60'
              }`}
            />
          </div>
        ))}
      </nav>

      <nav
        aria-label="Salto rápido entre secciones"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-center gap-1 border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur md:hidden"
      >
        {SECTION_IDS.map((id, i) => (
          <button
            key={id}
            type="button"
            onClick={() => goToSection(id)}
            aria-current={activeSection === i ? 'step' : undefined}
            className={`rounded-full px-2 py-1.5 text-[11px] font-semibold transition ${
              activeSection === i ? 'bg-[#6B5CE7] text-white' : 'text-[#475569]'
            }`}
          >
            {['Inicio', 'Pilares', '3D', 'Espacios', 'Aliados', 'Fin'][i]}
          </button>
        ))}
      </nav>

      <ConsentModal
        open={consentOpen}
        locale={locale}
        onClose={() => setConsentOpen(false)}
        onAccept={acceptConsent}
      />
      <GodotViewer
        open={viewerOpen}
        locale={locale}
        utm={utm}
        onClose={() => setViewerOpen(false)}
      />
    </>
  );
}
