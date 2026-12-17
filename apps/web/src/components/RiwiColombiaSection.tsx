import type { Locale } from '../types/analytics';

/** Displays the approved campus map. */
export default function RiwiColombiaSection({ locale }: { locale: Locale }) {
  const image = `${import.meta.env.BASE_URL}assets/mapa-colombia.png`;
  const description = locale === 'es'
    ? 'Mapa de Colombia con las sedes RIWI en Barranquilla, Medellín, Armenia y San Andrés.'
    : 'Map of Colombia showing RIWI campuses in Barranquilla, Medellín, Armenia and San Andrés.';

  return (
    <section id="sedes" className="riwi-colombia-section" aria-label={locale === 'es' ? 'Sedes RIWI en Colombia' : 'RIWI campuses in Colombia'}>
      <img src={image} alt={description} width={2688} height={1512} loading="lazy" decoding="async" />
    </section>
  );
}
