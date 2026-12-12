import type { DateRange, MetricsDataset } from '../types/analytics';
import { ROOMS } from './riwiContent';

export const RANGE_LABELS: Record<DateRange, string> = {
  '7d': 'Últimos 7 días',
  '30d': 'Últimos 30 días',
  all: 'Histórico',
};

const TRAFFIC_BASE = [
  { source: 'Instagram', utmSource: 'instagram', sharePct: 44, color: '#6B5CFF' },
  { source: 'TikTok', utmSource: 'tiktok', sharePct: 28, color: '#AAA2FF' },
  { source: 'Códigos QR Físicos', utmSource: 'qr_feria', sharePct: 15, color: '#171E4A' },
  { source: 'Facebook', utmSource: 'facebook', sharePct: 8, color: '#8DA63E' },
  { source: 'Directo', utmSource: 'directo', sharePct: 5, color: '#697077' },
];

const GEO_BY_RANGE: Record<DateRange, MetricsDataset['geo']> = {
  '7d': [
    { city: 'Barranquilla', department: 'Atlántico', visits: 342, avgTime: '05:31', completionPct: 71.2 },
    { city: 'Soledad', department: 'Atlántico', visits: 118, avgTime: '04:58', completionPct: 64.8 },
    { city: 'Cartagena', department: 'Bolívar', visits: 86, avgTime: '05:07', completionPct: 62.4 },
    { city: 'Santa Marta', department: 'Magdalena', visits: 54, avgTime: '04:44', completionPct: 58.9 },
    { city: 'Medellín', department: 'Antioquia', visits: 39, avgTime: '05:12', completionPct: 66.1 },
    { city: 'Bogotá D.C.', department: 'Bogotá D.C.', visits: 31, avgTime: '04:37', completionPct: 55.3 },
  ],
  '30d': [
    { city: 'Barranquilla', department: 'Atlántico', visits: 1482, avgTime: '05:14', completionPct: 68.5 },
    { city: 'Soledad', department: 'Atlántico', visits: 512, avgTime: '04:52', completionPct: 63.7 },
    { city: 'Cartagena', department: 'Bolívar', visits: 374, avgTime: '05:02', completionPct: 61.9 },
    { city: 'Santa Marta', department: 'Magdalena', visits: 228, avgTime: '04:41', completionPct: 57.4 },
    { city: 'Medellín', department: 'Antioquia', visits: 166, avgTime: '05:08', completionPct: 64.6 },
    { city: 'Bogotá D.C.', department: 'Bogotá D.C.', visits: 129, avgTime: '04:36', completionPct: 54.8 },
  ],
  all: [
    { city: 'Barranquilla', department: 'Atlántico', visits: 4210, avgTime: '05:09', completionPct: 67.8 },
    { city: 'Soledad', department: 'Atlántico', visits: 1435, avgTime: '04:49', completionPct: 63.1 },
    { city: 'Cartagena', department: 'Bolívar', visits: 1022, avgTime: '04:58', completionPct: 61.2 },
    { city: 'Santa Marta', department: 'Magdalena', visits: 618, avgTime: '04:39', completionPct: 56.7 },
    { city: 'Medellín', department: 'Antioquia', visits: 447, avgTime: '05:04', completionPct: 63.9 },
    { city: 'Bogotá D.C.', department: 'Bogotá D.C.', visits: 358, avgTime: '04:33', completionPct: 54.1 },
  ],
};

const FUNNEL_TEMPLATE: Array<{ reachPct: number; avgSeconds: number; shortName: string }> = [
  { reachPct: 100, avgSeconds: 42, shortName: 'Fachada' },
  { reachPct: 89, avgSeconds: 68, shortName: 'Aula Dev' },
  { reachPct: 81, avgSeconds: 54, shortName: 'Aula Inglés' },
  { reachPct: 76, avgSeconds: 51, shortName: 'Socioemocional' },
  { reachPct: 72, avgSeconds: 59, shortName: 'Zona Proyectos' },
  { reachPct: 68.5, avgSeconds: 44, shortName: 'Cierre' },
];

export function getMockMetrics(range: DateRange): MetricsDataset {
  const uniqueVisits = range === '7d' ? 671 : range === '30d' ? 1482 : 4210;

  const funnel = ROOMS.map((room, i) => {
    const t = FUNNEL_TEMPLATE[i];
    return {
      roomId: room.id,
      shortName: t.shortName,
      reachPct: t.reachPct,
      visitors: Math.round((uniqueVisits * t.reachPct) / 100),
      avgSeconds: t.avgSeconds,
    };
  });

  return {
    range,
    generatedAt: new Date().toISOString(),
    kpis: {
      uniqueVisits,
      visitsDeltaPct: range === '7d' ? 12.6 : range === '30d' ? 18.4 : 34.2,
      avgDurationSecondsLabel: range === '7d' ? '05:31 min' : '05:14 min',
      avgDurationSeconds: range === '7d' ? 331 : 314,
      completionRatePct: range === '7d' ? 71.2 : 68.5,
      completionDeltaPt: range === '7d' ? 2.1 : 3.4,
      topChannel: 'Instagram',
      topChannelSharePct: 44,
    },
    funnel,
    traffic: TRAFFIC_BASE.map((t) => ({
      ...t,
      visits: Math.round((uniqueVisits * t.sharePct) / 100),
    })),
    geo: GEO_BY_RANGE[range],
  };
}

export { TRAFFIC_BASE };
