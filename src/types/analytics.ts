export type Locale = 'es' | 'en';

export type DateRange = '7d' | '30d' | 'all';

export interface UtmParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
}

export type RoomId =
  | 'fachada'
  | 'aula-desarrollo'
  | 'aula-ingles'
  | 'socioemocional'
  | 'zona-proyectos'
  | 'cierre';

export interface RoomVisitMetric {
  roomId: RoomId;
  /** Nombre corto para ejes de gráficas */
  shortName: string;
  /** % de sesiones que llegaron a esta sala */
  reachPct: number;
  /** Visitantes únicos estimados en el rango */
  visitors: number;
  /** Tiempo promedio en la sala, en segundos */
  avgSeconds: number;
}

export interface GeoMetric {
  city: string;
  department: string;
  visits: number;
  avgTime: string;
  completionPct: number;
}

export interface TrafficSlice {
  source: string;
  /** utm_source crudo */
  utmSource: string;
  sharePct: number;
  visits: number;
  color: string;
}

export interface KpiSet {
  uniqueVisits: number;
  visitsDeltaPct: number;
  avgDurationSecondsLabel: string;
  avgDurationSeconds: number;
  completionRatePct: number;
  completionDeltaPt: number;
  topChannel: string;
  topChannelSharePct: number;
}

export type AnalyticsEventType =
  | 'tour_started'
  | 'tour_completed'
  | 'tour_exited'
  | 'consent_accepted'
  | 'room_viewed'
  | 'cta_coder_clicked'
  | 'cta_business_clicked';

export interface AnalyticsEvent {
  type: AnalyticsEventType;
  /** ISO timestamp */
  at: string;
  utm: UtmParams;
  roomId?: RoomId;
  metadata?: Record<string, string | number | boolean>;
}

export interface MetricsDataset {
  range: DateRange;
  kpis: KpiSet;
  funnel: RoomVisitMetric[];
  traffic: TrafficSlice[];
  geo: GeoMetric[];
  generatedAt: string;
}
