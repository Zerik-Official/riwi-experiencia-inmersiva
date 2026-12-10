import type { AnalyticsEvent, DateRange, MetricsDataset, UtmParams } from '../types/analytics';
import { getMockMetrics } from '../data/mockMetrics';

const STORAGE_KEY = 'riwi_utm_params';
const EVENTS_KEY = 'riwi_analytics_events';

/**
 * Capa de servicios HTTP lista para conectar el Backend REST de RIWI.
 * Si se define VITE_API_URL en el entorno, los eventos y métricas se
 * consultan contra ese backend; en caso contrario se usan datos mock
 * locales (útiles para demostración y desarrollo sin backend).
 */
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export function readUtmFromLocation(): UtmParams {
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source')?.trim().toLowerCase() || 'directo',
    utm_medium: params.get('utm_medium')?.trim() || '',
    utm_campaign: params.get('utm_campaign')?.trim() || '',
  };
}

export function getStoredUtm(): UtmParams {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as UtmParams;
  } catch {
    /* sessionStorage no disponible: se captura de nuevo de la URL */
  }
  const fromUrl = readUtmFromLocation();
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fromUrl));
  } catch {
    /* sin almacenamiento: la app sigue funcionando con los valores en memoria */
  }
  return fromUrl;
}

export function buildGodotUrl(utm: UtmParams): string {
  const q = new URLSearchParams();
  q.set('utm_source', utm.utm_source);
  if (utm.utm_medium) q.set('utm_medium', utm.utm_medium);
  if (utm.utm_campaign) q.set('utm_campaign', utm.utm_campaign);
  return `/godot/index.html?${q.toString()}`;
}

export async function trackEvent(event: AnalyticsEvent): Promise<void> {
  try {
    const raw = sessionStorage.getItem(EVENTS_KEY);
    const events = raw ? (JSON.parse(raw) as AnalyticsEvent[]) : [];
    events.push(event);
    sessionStorage.setItem(EVENTS_KEY, JSON.stringify(events.slice(-200)));
  } catch {
    /* el tracking nunca debe romper la experiencia */
  }

  if (!API_BASE) return;
  try {
    await fetch(`${API_BASE}/analytics/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
      keepalive: true,
    });
  } catch {
    /* fallo de red silencioso: la experiencia continúa */
  }
}

export async function fetchMetrics(range: DateRange): Promise<MetricsDataset> {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/analytics/metrics?range=${range}`);
      if (res.ok) return (await res.json()) as MetricsDataset;
    } catch {
      /* fallback a mock si el backend no responde */
    }
  }
  // Pequeña latencia simulada para que el panel se sienta como un servicio real.
  await new Promise((resolve) => setTimeout(resolve, 220));
  return getMockMetrics(range);
}
