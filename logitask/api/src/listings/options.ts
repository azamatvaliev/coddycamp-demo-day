/**
 * E'londagi qo'shimcha ma'lumotlar (Della'dagi "Дополнительная информация").
 * kind: belgi (flag) yoki qiymatli (int / text / time / date / pallet).
 * Frontend'dagi web/src/components/listings/options.ts bilan bir xil bo'lishi kerak.
 */
export type OptKind = 'flag' | 'int' | 'text' | 'time' | 'date' | 'pallet';
export const OPTIONS: Record<string, OptKind> = {
  // Hujjatlar
  CMR: 'flag', TIR: 'flag', T1: 'flag', T2: 'flag', ADR: 'int', EKMT: 'flag', SANPASSPORT: 'flag', SANBOOK: 'flag', CUSTOMS_CERT: 'flag', CUSTOMS_CONTROL: 'flag',
  // Yuklash
  LOAD_SIDE: 'flag', LOAD_TOP: 'flag', LOAD_BACK: 'flag', UNTENT: 'flag', PERMANENT: 'flag', WEEKLY: 'flag', DAILY: 'flag', ROUND_CLOCK: 'flag', SEAL: 'flag',
  LOAD_AT: 'time', UNLOAD_BY: 'time', UNLOAD_DATE: 'date', LOAD_PLACES: 'int', UNLOAD_PLACES: 'int', BIG_BAG: 'int',
  PNEUMATIC: 'flag', TAIL_LIFT: 'flag', CURTAIN: 'flag', PYRAMID: 'flag', CRATE: 'flag', MANIPULATOR: 'flag', PALLET_JACK: 'flag', RAMP: 'flag',
  // Shartlar
  TEMPERATURE: 'text', HOOKS: 'flag', PALLETS: 'int', CORNERS: 'int', PALLET_TYPE: 'pallet', STRAPS: 'int', STANDS: 'flag', RIGID_SIDE: 'flag',
  WOOD_FLOOR: 'flag', CONIKS: 'flag', MEGA: 'flag', JUMBO: 'flag', HATCHES: 'flag', FAST_UNLOAD: 'flag',
  // Qo'shimcha
  READY: 'flag', ROUND_TRIP: 'flag', FORWARDER: 'flag', URGENT: 'flag', PERISHABLE: 'flag', PLATES_NOW: 'flag', CARRIER_ONLY: 'flag',
  TO_WAREHOUSE: 'flag', REQUIRE_GPS: 'flag', FERRY: 'flag', THERMOGRAPH: 'flag',
};
const PALLETS = ['EUR', 'FIN', 'US', 'OTHER'];

/** Noma'lum kodlarni tashlaydi, qiymatlarni tekshiradi. Xato bo'lsa — matn qaytaradi */
export function cleanOptions(codes: string[] = [], values: Record<string, unknown> = {}): { options: string[]; optionValues: Record<string, string> | null } | string {
  const options = [...new Set(codes)].filter((c) => Object.hasOwn(OPTIONS, c));
  const out: Record<string, string> = {};
  for (const c of options) {
    const kind = OPTIONS[c];
    if (kind === 'flag') continue;
    const raw = values[c];
    if (raw == null || raw === '') continue; // qiymat ixtiyoriy
    const v = String(raw).trim();
    if (kind === 'int' && !(/^\d{1,4}$/.test(v) && (c !== 'ADR' || (+v >= 1 && +v <= 9)))) return `Noto'g'ri qiymat: ${c}`;
    if (kind === 'time' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) return `Vaqt noto'g'ri: ${c}`;
    if (kind === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return `Sana noto'g'ri: ${c}`;
    if (kind === 'pallet' && !PALLETS.includes(v)) return `Pallet turi noto'g'ri`;
    if (kind === 'text' && v.length > 20) return `Qiymat juda uzun: ${c}`;
    out[c] = v;
  }
  return { options, optionValues: Object.keys(out).length ? out : null };
}
