import {
  ArrowRight,
  Briefcase,
  Building2,
  Clock3,
  Code2,
  FolderGit2,
  Languages,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import RevealSection from './RevealSection';
import { ROOMS, UI, type RoomContent } from '../data/riwiContent';
import type { Locale } from '../types/analytics';

const ICONS: Record<RoomContent['iconKey'], LucideIcon> = {
  building: Building2,
  code: Code2,
  languages: Languages,
  users: Users,
  folder: FolderGit2,
  briefcase: Briefcase,
};

const CARD_ACCENTS: Record<RoomContent['id'], string> = {
  fachada: 'from-[#6B5CE7]/15 via-[#F6F5FF] to-white',
  'aula-desarrollo': 'from-[#6B5CE7]/20 via-[#EEECFF] to-white',
  'aula-ingles': 'from-indigo-500/15 via-[#F6F5FF] to-white',
  socioemocional: 'from-violet-500/15 via-[#F6F5FF] to-white',
  'zona-proyectos': 'from-[#6B5CE7]/20 via-indigo-50 to-white',
  cierre: 'from-[#131A38]/10 via-[#F6F5FF] to-white',
};

interface SpacePreviewGridProps {
  locale: Locale;
  onSelectRoom: (room: RoomContent) => void;
}

/** Grilla compacta de 6 salas en escritorio y carrusel horizontal en móvil. */
export default function SpacePreviewGrid({ locale, onSelectRoom }: SpacePreviewGridProps) {
  const t = UI[locale];
  return (
    <div className="flex snap-x gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:pb-0">
      {ROOMS.map((room, i) => {
        const Icon = ICONS[room.iconKey];
        return (
          <RevealSection
            key={room.id}
            delay={i * 70}
            className="w-[265px] shrink-0 snap-start sm:w-[295px] md:w-auto"
          >
            <button
              type="button"
              onClick={() => onSelectRoom(room)}
              className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#6B5CE7]/50 hover:shadow-md"
            >
              {/* Encabezado visual compacto de la sala */}
              <div
                className={`flex items-center justify-between border-b border-slate-100 bg-gradient-to-r ${CARD_ACCENTS[room.id]} px-4 py-3`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#6B5CE7] shadow-xs transition group-hover:bg-[#6B5CE7] group-hover:text-white">
                    <Icon strokeWidth={1.5} className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-bold tracking-wider text-[#6B5CE7]">
                    {room.step}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#475569]">
                  <Clock3 strokeWidth={1.5} className="h-3 w-3 text-[#6B5CE7]" />
                  {room.duration}
                </span>
              </div>

              {/* Contenido de la sala */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="text-[15px] font-bold leading-snug text-[#131A38] md:text-[16px]">
                    {room.title[locale]}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#475569] md:text-[13px]">
                    {room.description[locale]}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#6B5CE7]" aria-hidden="true" />
                    {room.highlight[locale]}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6B5CE7] transition group-hover:translate-x-0.5">
                    {t.spacesCta}
                    <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </button>
          </RevealSection>
        );
      })}
    </div>
  );
}
