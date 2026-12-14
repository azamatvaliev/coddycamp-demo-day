// Qo'shimcha ma'lumotlar katalogi (Della'dagi "Дополнительная информация").
// api/src/listings/options.ts bilan bir xil bo'lishi kerak.
export type OptKind = 'flag' | 'int' | 'text' | 'time' | 'date' | 'pallet';
export type OptGroup = 'docs' | 'loading' | 'cond' | 'extra';
export type Opt = { code: string; kind: OptKind; fixed?: string; ph?: string };

const o = (code: string, kind: OptKind = 'flag', extra: Partial<Opt> = {}): Opt => ({ code, kind, ...extra });

export const OPTION_GROUPS: { id: OptGroup; items: Opt[] }[] = [
  { id: 'docs', items: [o('CMR', 'flag', { fixed: 'CMR' }), o('TIR', 'flag', { fixed: 'TIR' }), o('T1', 'flag', { fixed: 'T1' }), o('T2', 'flag', { fixed: 'T2' }),
    o('ADR', 'int', { fixed: 'ADR', ph: '1–9' }), o('EKMT', 'flag', { fixed: 'CEMT (EKMT)' }), o('SANPASSPORT'), o('SANBOOK'), o('CUSTOMS_CERT'), o('CUSTOMS_CONTROL')] },
  { id: 'loading', items: [o('LOAD_SIDE'), o('LOAD_TOP'), o('LOAD_BACK'), o('UNTENT'), o('PERMANENT'), o('WEEKLY'), o('DAILY'), o('ROUND_CLOCK'), o('SEAL'),
    o('LOAD_AT', 'time'), o('UNLOAD_BY', 'time'), o('UNLOAD_DATE', 'date'), o('LOAD_PLACES', 'int', { ph: '2' }), o('UNLOAD_PLACES', 'int', { ph: '2' }), o('BIG_BAG', 'int', { ph: '20' }),
    o('PNEUMATIC'), o('TAIL_LIFT'), o('CURTAIN'), o('PYRAMID'), o('CRATE'), o('MANIPULATOR'), o('PALLET_JACK'), o('RAMP')] },
  { id: 'cond', items: [o('TEMPERATURE', 'text', { ph: '+2…+6 °C' }), o('HOOKS'), o('PALLETS', 'int', { ph: '33' }), o('CORNERS', 'int', { ph: '20' }), o('PALLET_TYPE', 'pallet'),
    o('STRAPS', 'int', { ph: '10' }), o('STANDS'), o('RIGID_SIDE'), o('WOOD_FLOOR'), o('CONIKS'), o('MEGA', 'flag', { fixed: 'Mega' }), o('JUMBO', 'flag', { fixed: 'Jumbo' }), o('HATCHES'), o('FAST_UNLOAD')] },
  { id: 'extra', items: [o('READY'), o('ROUND_TRIP'), o('FORWARDER'), o('URGENT'), o('PERISHABLE'), o('PLATES_NOW'), o('CARRIER_ONLY'), o('TO_WAREHOUSE'), o('REQUIRE_GPS'), o('FERRY'), o('THERMOGRAPH')] },
];
export const ALL_OPTIONS: Opt[] = OPTION_GROUPS.flatMap((g) => g.items);
export const OPTION_MAP = Object.fromEntries(ALL_OPTIONS.map((x) => [x.code, x])) as Record<string, Opt>;
export const PALLET_TYPES = ['EUR', 'FIN', 'US', 'OTHER'] as const;
/** Qidiruvda filtrlash mumkin bo'lgan asosiy talablar */
export const FILTER_OPTIONS = ['CMR', 'TIR', 'T1', 'ADR', 'EKMT', 'SANPASSPORT', 'TAIL_LIFT', 'LOAD_SIDE', 'LOAD_TOP', 'URGENT', 'READY', 'ROUND_TRIP'];
