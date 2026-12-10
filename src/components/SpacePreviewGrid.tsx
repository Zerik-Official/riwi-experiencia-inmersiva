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

interface SpacePreviewGridProps {
  locale: Locale;
  onSelectRoom: (room: RoomContent) => void;
}

/** Carrusel horizontal en móvil y grilla limpia en escritorio, con entrada escalonada. */
export default function SpacePreviewGrid({ locale, onSelectRoom }: SpacePreviewGridProps) {
  const t = UI[locale];
  return (
    <div className="flex snap-x gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-6 md:overflow-visible md:pb-0">
      {ROOMS.map((room, i) => {
        const Icon = ICONS[room.iconKey];
        return (
          <RevealSection
            key={room.id}
            delay={i * 80}
            className="w-[260px] shrink-0 snap-start sm:w-[300px] md:w-auto"
          >
            <button
              type="button"
              onClick={() => onSelectRoom(room)}
              className="group flex h-full w-full flex-col rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-sm md:p-5"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6F5FF] md:h-14 md:w-14">
                <Icon strokeWidth={1.5} className="h-7 w-7 text-[#6B5CE7]" />
              </span>

              <div className="mt-3 md:mt-4">
                <span className="text-[11px] font-medium text-[#94A3B8]">{room.step}</span>
                <h3 className="mt-1 text-[16px] font-bold leading-[1.2] text-[#131A38] md:text-[18px]">
                  {room.title[locale]}
                </h3>
                <p className="mt-1.5 text-[12px] font-medium text-[#6B5CE7] md:mt-2 md:text-sm">
                  {room.detail[locale]}
                </p>
                <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-[#475569] md:mt-2 md:line-clamp-none md:text-sm">
                  {room.description[locale]}
                </p>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#475569] md:mt-3 md:text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6B5CE7]" aria-hidden="true" />
                  {room.highlight[locale]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 strokeWidth={1.5} className="h-3.5 w-3.5" />
                  {room.duration}
                </span>
              </div>

              <span className="mt-2.5 inline-flex items-center gap-2 text-[12px] font-medium text-[#6B5CE7] transition group-hover:gap-3 md:mt-3 md:text-sm">
                {t.spacesCta}
                <ArrowRight strokeWidth={1.5} className="h-4 w-4" />
              </span>
            </button>
          </RevealSection>
        );
      })}
    </div>
  );
}
