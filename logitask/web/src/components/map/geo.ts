import { locName } from '@/lib/format';
import type { Lang, Loc } from '@/lib/types';
import type { GeoPoint } from './RouteGlobe';

/** Joy → xarita nuqtasi (koordinata bo'lmasa null) */
export const toGeo = (l: Loc | null | undefined, lang: Lang): GeoPoint | null =>
  l && l.lat != null && l.lng != null ? { lat: l.lat, lng: l.lng, name: locName(l, lang) } : null;
