import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Globe,
  MapPin,
  Play,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ConsentModal from '../components/ConsentModal';
import GodotViewer from '../components/GodotViewer';
import SpacePreviewGrid from '../components/SpacePreviewGrid';
import AlliesCarousel from '../components/AlliesCarousel';
import RiwiLogo from '../components/RiwiLogo';
import RevealSection from '../components/RevealSection';
import RiwiAiAssistant, { type LandingSectionId } from '../components/RiwiAiAssistant';
import { useAutoSectionScroll } from '../hooks/useAutoSectionScroll';
import { OFFICIAL, PILLARS, UI, type RoomContent } from '../data/riwiContent';
import { getStoredUtm, trackEvent } from '../services/api';
import type { Locale } from '../types/analytics';

const FOX_IMG = '/assets/figma/riwi-fox-astronaut.png';

const TECH_ORBIT_BADGES = [
  {
    name: 'Next.js',
    src: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg',
    posClass: 'top-[14%] left-[12%] sm:left-[16%]',
    delay: '0s',
    duration: '4.4s',
  },
  {
    name: 'React',
    src: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg',
    posClass: 'top-[42%] left-[4%] sm:left-[8%]',
    delay: '0.7s',
    duration: '5.1s',
  },
  {
    name: 'TypeScript',
    src: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
    posClass: 'bottom-[22%] left-[14%] sm:left-[18%]',
    delay: '1.3s',
    duration: '4.7s',
  },
  {
    name: 'Node.js',
    src: 'https://cdn.simpleicons.org/nodedotjs/5FA04E',
    posClass: 'top-[16%] right-[12%] sm:right-[16%]',
    delay: '0.4s',
    duration: '4.9s',
    imgClass: 'h-8 w-8 sm:h-9 sm:w-9 object-contain drop-shadow-sm',
  },
  {
    name: 'Python',
    src: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
    posClass: 'top-[44%] right-[4%] sm:right-[8%]',
    delay: '1.0s',
    duration: '5.3s',
  },
  {
    name: 'GitHub',
    src: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg',
    posClass: 'bottom-[22%] right-[14%] sm:right-[18%]',
    delay: '1.6s',
    duration: '4.2s',
  },
] as const;

const ORBIT_SPHERES = [
  { posClass: 'top-[28%] left-[7%] sm:left-[11%]', delay: '0.5s', duration: '4.6s' },
  { posClass: 'bottom-[34%] right-[6%] sm:right-[10%]', delay: '1.2s', duration: '5.2s' },
] as const;

const PILLAR_ICONS = { code: Code2, globe: Globe, users: Users } as const;

const SECTION_IDS: readonly LandingSectionId[] = [
  'inicio',
  'pilares',
  'recorrido',
  'espacios',
  'aliados',
] as const;

const SECTION_TOOLTIPS: Record<Locale, readonly string[]> = {
  es: ['01 Inicio', '02 Pilares', '03 Recorrido', '04 Espacios', '05 Aliados'],
  en: ['01 Home', '02 Pillars', '03 3D Tour', '04 Spaces', '05 Allies'],
};

const SECTION_FRAME =
  'flex min-h-[100dvh] w-full flex-col justify-center px-4 py-14 sm:px-10 md:h-[100dvh] md:py-8 lg:px-[6vw]';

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

      <main className="w-full overflow-x-clip bg-white pt-16 text-[#131A38]">
        {/* ================= 1 — HERO ================= */}
        <section
          id="inicio"
          className={`${SECTION_FRAME} border-b border-slate-100 bg-white bg-[radial-gradient(ellipse_at_top_right,_rgba(107,92,231,0.08),_transparent_60%)]`}
        >
          <RevealSection eager className="mx-auto w-full max-w-7xl">
            <div className="grid items-center gap-8 md:gap-10 lg:grid-cols-[1.08fr_0.92fr]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#475569]">
                    <MapPin strokeWidth={1.5} className="h-3.5 w-3.5 text-[#6B5CE7]" />
                    {locale === 'es' ? 'Sede Barranquilla' : 'Barranquilla Campus'}
                    <span className="hidden sm:inline"> · Calle 40 #46-223</span>
                  </span>
                </div>

                <span className="mt-4 block text-[10px] font-semibold tracking-[1.6px] text-[#6B5CE7] sm:mt-6 sm:text-[11px] sm:tracking-[1.8px]">
                  {t.heroEyebrow}
                </span>
                <h1 className="mt-2 text-[34px] font-bold leading-[1.08] tracking-[-0.04em] text-[#131A38] sm:mt-3 sm:text-[54px] lg:text-[clamp(44px,4.5vw,66px)]">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    {t.heroTitle && <span>{t.heroTitle}</span>}
                    <RiwiLogo className="h-10 w-auto shrink-0 object-contain sm:h-12 md:h-14" />
                    <em className="not-italic text-[#6B5CE7]">{t.heroTitleAccent}</em>
                  </span>
                </h1>

                <p className="mt-3 max-w-[520px] text-[13px] leading-relaxed text-[#475569] sm:mt-4 sm:text-[15px]">
                  {t.heroPara}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {t.heroChips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full bg-[#F6F5FF] px-3 py-1.5 text-[11px] font-medium text-[#6B5CE7]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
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
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-5 text-[13px] font-medium text-[#131A38] transition hover:border-[#6B5CE7] hover:text-[#6B5CE7] sm:min-h-[48px] sm:px-6 sm:text-[14px]"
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

              <div className="relative mx-auto flex w-full max-w-[380px] flex-col items-center justify-center py-4 sm:max-w-[440px] lg:max-w-[480px]">
                {/* Órbita SVG decorativa sutil en rotación lenta */}
                <svg
                  viewBox="0 0 420 420"
                  aria-hidden="true"
                  className="animate-orbit-slow pointer-events-none absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 sm:h-[420px] sm:w-[420px]"
                >
                  <circle
                    cx="210"
                    cy="210"
                    r="186"
                    fill="none"
                    stroke="#6B5CE7"
                    strokeOpacity="0.15"
                    strokeWidth="1.5"
                    strokeDasharray="8 10"
                  />
                  <circle
                    cx="210"
                    cy="210"
                    r="142"
                    fill="none"
                    stroke="#6B5CE7"
                    strokeOpacity="0.15"
                    strokeWidth="1"
                  />
                </svg>

                {/* Esferas 3D decorativas sobre la órbita */}
                {ORBIT_SPHERES.map((sphere, idx) => (
                  <div
                    key={idx}
                    aria-hidden="true"
                    className={`pointer-events-none absolute z-20 ${sphere.posClass}`}
                  >
                    <span
                      className="animate-float-badge block h-3.5 w-3.5 rounded-full bg-gradient-to-br from-[#8B7FF0] to-[#4F46E5] shadow-md"
                      style={{
                        animationDelay: sphere.delay,
                        animationDuration: sphere.duration,
                      }}
                    />
                  </div>
                ))}

                {/* 6 insignias tecnológicas oficiales con cápsula glassmorphism 3D */}
                {TECH_ORBIT_BADGES.map((badge) => (
                  <div
                    key={badge.name}
                    title={badge.name}
                    className={`absolute z-20 scale-90 sm:scale-100 ${badge.posClass}`}
                  >
                    <div
                      className="animate-float-badge"
                      style={{
                        animationDelay: badge.delay,
                        animationDuration: badge.duration,
                      }}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white bg-gradient-to-b from-white/95 to-slate-100/90 p-2.5 shadow-[0_10px_25px_-5px_rgba(19,26,56,0.14),0_4px_10px_-2px_rgba(107,92,231,0.12),inset_0_1px_1px_rgba(255,255,255,1)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:scale-115 sm:h-14 sm:w-14">
                        <img
                          src={badge.src}
                          alt={badge.name}
                          className={
                            'imgClass' in badge
                              ? badge.imgClass
                              : 'h-full w-full object-contain drop-shadow-sm'
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Zorro Astronauta integrado al fondo */}
                <img
                  src={FOX_IMG}
                  alt={
                    locale === 'es'
                      ? 'Zorro Astronauta de RIWI con bandera de Colombia'
                      : 'RIWI Astronaut Fox with Colombian flag'
                  }
                  className="relative z-10 mx-auto h-auto max-h-[66dvh] w-full max-w-[380px] object-contain mix-blend-multiply sm:max-w-[440px] lg:max-w-[480px]"
                />

                {/* Píldora flotante interactiva sobre la base */}
                <button
                  type="button"
                  onClick={() => openConsent(null)}
                  className="relative z-20 mx-auto -mt-4 flex max-w-fit cursor-pointer items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#6B5CE7]/50"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F6F5FF] text-[#6B5CE7]">
                    <Play strokeWidth={1.75} className="h-3.5 w-3.5 fill-current" />
                  </span>
                  <span className="whitespace-nowrap text-[12px] font-semibold text-[#131A38] sm:text-[13px]">
                    {locale === 'es'
                      ? 'Riwito te guía · Conoce la sede en 4 a 6 minutos'
                      : 'Riwito guides you · Discover the campus in 4 to 6 minutes'}
                  </span>
                </button>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ================= 2 — LO QUE NOS MUEVE / 3 PILARES ================= */}
        <section
          id="pilares"
          className={`${SECTION_FRAME} border-b border-slate-100 bg-[#F8FAFC]`}
        >
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <RevealSection className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F6F5FF] px-3.5 py-1 text-xs font-bold tracking-wider text-[#6B5CE7] uppercase">
                <span className="h-2 w-2 rounded-full bg-[#6B5CE7]" aria-hidden="true" />
                {t.introKicker}
              </span>
              <h2 className="mt-3 text-3xl font-extrabold leading-[1.1] tracking-tight text-[#131A38] sm:text-4xl lg:text-[42px]">
                {t.introTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                {t.introText}
              </p>

              <div className="mt-6 grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200/80 pt-5">
                {stats.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className={idx === 0 ? 'pr-3' : idx === 1 ? 'px-3' : 'pl-3'}
                  >
                    <strong className="block text-2xl font-extrabold text-[#6B5CE7] sm:text-3xl">
                      {stat.value}
                    </strong>
                    <span className="mt-1 block text-xs leading-snug text-[#475569]">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </RevealSection>

            <div className="divide-y divide-slate-200/80 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-xs sm:p-7 lg:col-span-7">
              {PILLARS.map((pillar, i) => {
                const Icon = PILLAR_ICONS[pillar.iconKey];
                return (
                  <RevealSection
                    key={pillar.title.es}
                    delay={i * 90}
                    className="py-4 first:pt-0 last:pb-0 sm:py-5"
                  >
                    <div className="group flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-4">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F6F5FF] text-[#6B5CE7] transition-colors duration-300 group-hover:bg-[#6B5CE7] group-hover:text-white">
                          <Icon strokeWidth={1.5} className="h-7 w-7" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[#131A38] sm:text-lg">
                            <span className="mr-1.5 font-mono text-sm text-[#6B5CE7]">
                              0{i + 1}
                            </span>
                            {pillar.title[locale]}
                          </h3>
                          <p className="mt-0.5 text-sm text-[#475569]">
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
        <section id="recorrido" className={`${SECTION_FRAME} border-b border-slate-100 bg-white`}>
          <RevealSection className="mx-auto w-full max-w-6xl">
            <div className="text-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F6F5FF] px-3 py-1.5 text-[10px] font-semibold text-[#6B5CE7] sm:px-4 sm:text-[11px]">
                {t.tourBadge} <b className="text-[13px] leading-none">•</b> {t.tourBadgeBold}
              </span>
              <h2 className="mt-3 text-[28px] font-bold leading-[1.05] tracking-[-0.04em] text-[#131A38] sm:mt-4 sm:text-[46px]">
                {t.tourTitleA}{' '}
                <em className="not-italic text-[#6B5CE7]">{t.tourTitleEm}</em>
              </h2>
              <p className="mx-auto mt-2 max-w-[520px] text-[12px] leading-relaxed text-[#475569] sm:mt-3 sm:text-[14px]">
                {locale === 'es'
                  ? 'Explora la sede desde adentro, sin instalar aplicaciones.'
                  : 'Explore the campus from the inside, no apps to install.'}
              </p>
            </div>

            <div
              className="mx-auto mt-6 max-w-5xl overflow-hidden rounded-3xl border border-slate-200 shadow-lg sm:mt-8"
              style={{ background: 'linear-gradient(135deg, #F6F5FF 0%, #FFFFFF 55%, #EEECFF 100%)' }}
            >
              {/* Barra superior estilo ventana / HUD */}
              <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-2.5 backdrop-blur-sm sm:px-6">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" aria-hidden="true" />
                  <span className="ml-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#131A38]">
                    <span className="animate-live-dot h-2 w-2 rounded-full bg-[#6B5CE7]" />
                    {locale === 'es'
                      ? 'Sede RIWI Barranquilla · Calle 40 #46-223'
                      : 'RIWI Barranquilla Campus · Calle 40 #46-223'}
                  </span>
                </div>
                <span className="hidden rounded-full bg-[#F6F5FF] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#6B5CE7] sm:inline-flex">
                  GODOT WEB 3D
                </span>
              </div>

              <div
                className="relative flex min-h-[250px] items-center justify-center overflow-hidden sm:min-h-[340px] lg:min-h-[370px]"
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
                  className="relative z-[1] max-h-[220px] w-auto object-contain mix-blend-multiply sm:max-h-[300px] lg:max-h-[330px]"
                />

                <button
                  type="button"
                  onClick={() => openConsent(null)}
                  className="absolute left-1/2 top-1/2 z-[3] inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-[#6B5CE7] px-6 py-3.5 text-[14px] font-semibold text-white shadow-[0_16px_40px_rgba(107,92,255,0.4)] transition hover:scale-105 hover:bg-[#5B4CD6] sm:gap-3 sm:px-8 sm:py-4 sm:text-[15px]"
                >
                  <Play strokeWidth={1.75} className="h-4 w-4 fill-current sm:h-5 sm:w-5" />
                  {t.openTour3d}
                  <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
                </button>

                <div className="absolute inset-x-3 bottom-3 z-[2] hidden items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/90 px-4 py-2.5 shadow-sm backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:flex">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6F5FF]">
                      <Code2 strokeWidth={1.5} className="h-4 w-4 text-[#6B5CE7]" />
                    </span>
                    <div className="text-left">
                      <b className="block text-[13px] font-bold text-[#131A38]">
                        {locale === 'es' ? 'Vista previa del recorrido' : 'Tour preview'}
                      </b>
                      <small className="block text-[11px] text-[#475569]">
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
        <section
          id="espacios"
          className={`${SECTION_FRAME} border-b border-slate-100 bg-[#F6F5FF]/60`}
        >
          <RevealSection className="mx-auto w-full max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-[11px] font-bold tracking-[1.6px] text-[#6B5CE7] shadow-xs">
                  {t.spacesKicker}
                </span>
                <h2 className="mt-2.5 text-[26px] font-bold leading-[1.08] tracking-[-0.03em] text-[#131A38] sm:text-[36px]">
                  {t.spacesTitle}
                </h2>
              </div>
              <p className="max-w-[420px] text-[12px] leading-relaxed text-[#475569] sm:text-[13px]">
                {t.spacesSubtitle}
              </p>
            </div>

            <div className="mt-5 sm:mt-6">
              <SpacePreviewGrid locale={locale} onSelectRoom={(room) => openConsent(room)} />
            </div>
          </RevealSection>
        </section>

        {/* ================= 5 — ALIADOS Y CIERRE ================= */}
        <section id="aliados" className={`${SECTION_FRAME} bg-white`}>
          <RevealSection className="mx-auto w-full max-w-6xl">
            <div className="text-center">
              <span className="text-[11px] font-bold tracking-[1.8px] text-[#6B5CE7] uppercase">
                RIWI · BARRANQUILLA
              </span>
              <h2 className="mt-2 text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[#131A38] sm:text-[38px]">
                {t.partnersLabel}
              </h2>
            </div>

            <AlliesCarousel className="mt-6 sm:mt-8" label={t.partnersLabel} />

            <div className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-2 md:gap-6">
              <a
                href={OFFICIAL.riwiUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  void trackEvent({ type: 'cta_coder_clicked', at: new Date().toISOString(), utm })
                }
                className="group relative overflow-hidden rounded-3xl border border-[#6B5CE7]/25 bg-gradient-to-br from-[#6B5CE7] to-[#5849EB] p-6 text-white shadow-[0_18px_40px_rgba(107,92,231,0.25)] transition duration-300 hover:-translate-y-0.5 md:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white">
                      <Code2 strokeWidth={1.5} className="h-3.5 w-3.5" />
                      {locale === 'es' ? 'Becas 100% condonables' : '100% forgivable scholarships'}
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-white md:text-2xl">{t.ctaCoder}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/85">
                      {t.ctaCoderText}
                    </p>
                  </div>
                  <ArrowRight
                    strokeWidth={1.5}
                    className="h-6 w-6 shrink-0 text-white transition group-hover:translate-x-1"
                  />
                </div>
              </a>

              <a
                href={OFFICIAL.riwiUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  void trackEvent({
                    type: 'cta_business_clicked',
                    at: new Date().toISOString(),
                    utm,
                  })
                }
                className="group rounded-3xl border border-slate-200 bg-[#F8FAFC] p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[#6B5CE7] hover:bg-white hover:shadow-lg md:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5FF] px-3 py-1 text-[11px] font-semibold text-[#6B5CE7]">
                      <BriefcaseBusiness strokeWidth={1.5} className="h-3.5 w-3.5" />
                      {locale === 'es' ? 'Contratación y Coworking' : 'Hiring & Coworking'}
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-[#131A38] md:text-2xl">
                      {t.ctaBusiness}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {t.ctaBusinessText}
                    </p>
                  </div>
                  <ArrowRight
                    strokeWidth={1.5}
                    className="h-6 w-6 shrink-0 text-[#6B5CE7] transition group-hover:translate-x-1"
                  />
                </div>
              </a>
            </div>
          </RevealSection>
        </section>
      </main>

      {/* ================= FOOTER INSTITUCIONAL ================= */}
      <footer id="footer" className="w-full bg-[#131A38] pb-20 pt-14 text-white md:py-16">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-10 lg:px-[6vw]">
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
                {locale === 'es' ? 'Explora la Sede' : 'Explore the Campus'}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {[
                  { id: 'inicio', label: locale === 'es' ? 'Inicio' : 'Home' },
                  { id: 'pilares', label: locale === 'es' ? 'Pilares' : 'Pillars' },
                  { id: 'recorrido', label: locale === 'es' ? 'Recorrido 3D' : '3D Tour' },
                  { id: 'espacios', label: locale === 'es' ? '6 salas' : '6 rooms' },
                  { id: 'aliados', label: locale === 'es' ? 'Aliados' : 'Allies' },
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
                {locale === 'es' ? 'Conecta con RIWI' : 'Connect with RIWI'}
              </h3>
              <ul className="mt-4 space-y-3">
                <li>
                  <a
                    href={OFFICIAL.riwiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                  >
                    <b className="block text-[13px] font-semibold text-white transition group-hover:text-[#AAA2FF]">
                      {t.ctaCoder}
                    </b>
                    <small className="block text-[11px] text-slate-400">
                      {locale === 'es' ? 'Becas 100% condonables' : '100% forgivable scholarships'}
                    </small>
                  </a>
                </li>
                <li>
                  <a
                    href={OFFICIAL.riwiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                  >
                    <b className="block text-[13px] font-semibold text-white transition group-hover:text-[#AAA2FF]">
                      {t.ctaBusiness}
                    </b>
                    <small className="block text-[11px] text-slate-400">
                      {locale === 'es' ? 'Empresas' : 'Companies'}
                    </small>
                  </a>
                </li>
                <li>
                  <a
                    href={OFFICIAL.riwiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                  >
                    <b className="block text-[13px] font-semibold text-white transition group-hover:text-[#AAA2FF]">
                      Coworking
                    </b>
                    <small className="block text-[11px] text-slate-400">
                      {locale === 'es' ? 'Espacios en la sede' : 'Spaces on campus'}
                    </small>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-bold uppercase tracking-[1.4px] text-white">
                {locale === 'es' ? 'Ubicación y Legal' : 'Location & Legal'}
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
                  {locale === 'es'
                    ? 'Política de Tratamiento de Datos (Ley 1581 de 2012)'
                    : 'Data Processing Policy (Law 1581 of 2012)'}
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
                  {locale === 'es' ? 'Panel interno /admin' : 'Internal panel /admin'}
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

      {/* Indicador de Navegación Lateral (5 Floating Dots) */}
      <nav
        aria-label="Navegación por secciones"
        className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3.5 md:flex"
      >
        {SECTION_IDS.map((id, i) => (
          <div key={id} className="group relative flex items-center justify-end">
            <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-[#131A38] px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
              {SECTION_TOOLTIPS[locale][i]}
            </span>
            <button
              type="button"
              onClick={() => goToSection(id)}
              aria-label={SECTION_TOOLTIPS[locale][i]}
              aria-current={activeSection === i ? 'step' : undefined}
              className={
                activeSection === i
                  ? 'h-6 w-2 cursor-pointer rounded-full bg-[#6B5CE7] transition-all duration-300'
                  : 'h-2 w-2 cursor-pointer rounded-full bg-slate-300 transition-all hover:bg-[#6B5CE7]/50'
              }
            />
          </div>
        ))}
      </nav>

      {/* Salto rápido en móvil (< 768px) */}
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
            className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition ${
              activeSection === i ? 'bg-[#6B5CE7] text-white' : 'text-[#475569]'
            }`}
          >
            {['Inicio', 'Pilares', '3D', 'Espacios', 'Aliados'][i]}
          </button>
        ))}
      </nav>

      <RiwiAiAssistant
        activeSectionId={SECTION_IDS[activeSection] ?? 'inicio'}
        locale={locale}
        hidden={viewerOpen}
        onStartTour={() => openConsent(null)}
        onNavigate={goToSection}
      />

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
