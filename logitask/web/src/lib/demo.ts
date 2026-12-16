// Demo rejim: backend ulanmagan bo'lsa sayt bo'sh qolmasin — namunaviy e'lonlar ko'rsatiladi.
// Faqat o'qish so'rovlari (GET). Kirish, e'lon berish, chat — demo rejimda ishlamaydi.
import raw from './demo-data.json';
import type { Listing, ListingDetail, Loc, Page, PopularRoute, Profile, Stats } from './types';

type Data = {
  snapshot: string; items: Listing[]; details: Record<string, ListingDetail>;
  users: Record<string, Profile>; stats: Stats; routes: PopularRoute[];
};

/** NEXT_PUBLIC_DEMO=1 bo'lsa backendga umuman murojaat qilinmaydi */
export const DEMO_ONLY = process.env.NEXT_PUBLIC_DEMO === '1';

let cache: Data | null = null;
/** Sanalarni bugungi kunga suramiz — e'lonlar "eskirgan" ko'rinmasin */
function data(): Data {
  if (cache) return cache;
  const shift = Date.now() - Date.parse((raw as Data).snapshot);
  const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
  cache = JSON.parse(JSON.stringify(raw), (_k, v) =>
    typeof v === 'string' && iso.test(v) ? new Date(Date.parse(v) + shift).toISOString() : v) as Data;
  const ids = new Set(cache.items.map((l) => l.id));
  for (const d of Object.values(cache.details)) d.similar = (d.similar ?? []).filter((s) => ids.has(s.id));
  return cache;
}

type Q = Record<string, string | number | undefined | null>;

function locations(): Loc[] {
  const m = new Map<string, Loc>();
  for (const l of data().items) for (const x of [l.from, l.to, l.from2, l.to2]) if (x) m.set(x.id, x);
  return [...m.values()];
}

const matchLoc = (loc: Loc | null, id: string) => !!loc && (loc.id === id || loc.parent?.id === id || loc.country.toLowerCase() === id);

function listings(q: Q): Page<Listing> {
  let items = data().items.filter((l) => l.status === 'ACTIVE');
  const s = (k: string) => (q[k] == null || q[k] === '' ? null : String(q[k]));
  if (s('type')) items = items.filter((l) => l.type === s('type'));
  if (s('owner')) items = items.filter((l) => l.owner.id === s('owner'));
  if (s('from')) items = items.filter((l) => matchLoc(l.from, s('from')!) || matchLoc(l.from2, s('from')!));
  if (s('to')) items = items.filter((l) => matchLoc(l.to, s('to')!) || matchLoc(l.to2, s('to')!));
  if (s('body')) items = items.filter((l) => s('body')!.split(',').includes(l.bodyType));
  if (s('cat')) items = items.filter((l) => l.category && s('cat')!.split(',').includes(l.category));
  if (s('vk')) items = items.filter((l) => l.vehicleKind === s('vk'));
  if (s('hum') === '1') items = items.filter((l) => l.humanitarian);
  if (s('gps') === '1') items = items.filter((l) => l.hasGps);
  const limit = Number(q.limit) || 20;
  const page = Math.max(1, Number(q.page) || 1);
  return { items: items.slice((page - 1) * limit, page * limit), total: items.length, page, pages: Math.max(1, Math.ceil(items.length / limit)) };
}

/** Demo javob; topilmasa `undefined` — chaqiruvchi "demo rejimda mavjud emas" xatosini beradi */
export function demoResponse(path: string, method: string, q: Q): unknown | undefined {
  if (method !== 'GET') return undefined;
  const d = data();
  if (path === '/listings') return listings(q);
  if (path === '/listings/stats') return d.stats;
  if (path === '/listings/popular-routes') return d.routes;
  if (path === '/locations') {
    const term = String(q.q ?? '').trim().toLowerCase();
    return (term ? locations().filter((l) => Object.values(l.name).some((n) => n.toLowerCase().includes(term))) : locations()).slice(0, Number(q.limit) || 8);
  }
  if (path === '/locations/by-ids') {
    const want = String(q.ids ?? '').split(',');
    return locations().filter((l) => want.includes(l.id));
  }
  let m = path.match(/^\/listings\/([^/]+)$/);
  if (m) return d.details[m[1]];
  m = path.match(/^\/users\/([^/]+)$/);
  if (m) return d.users[m[1]];
  return undefined;
}
