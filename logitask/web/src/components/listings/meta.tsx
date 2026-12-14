import {
  Anvil, Apple, BrickWall, Car, Cog, CupSoda, FlaskConical, House, Package, Refrigerator, Shirt, ShoppingBag, ShoppingBasket, Sofa, Sprout,
  UtensilsCrossed, Wheat, type LucideIcon,
} from 'lucide-react';
import type { CargoCategory, LoadMode, Messenger, PriceUnit, VehicleKind } from '@/lib/types';

/** Yuk turlari — ikonka bilan (forma, filtr, kartochka uchun umumiy) */
export const CATEGORIES: { id: CargoCategory; icon: LucideIcon }[] = [
  { id: 'FOOD', icon: ShoppingBasket }, { id: 'FRUIT_VEG', icon: Apple }, { id: 'GRAIN', icon: Wheat }, { id: 'DRINKS', icon: CupSoda },
  { id: 'FURNITURE', icon: Sofa }, { id: 'DISHES', icon: UtensilsCrossed }, { id: 'APPLIANCES', icon: Refrigerator }, { id: 'TEXTILE', icon: Shirt },
  { id: 'COTTON', icon: Sprout }, { id: 'BUILDING', icon: BrickWall }, { id: 'METAL', icon: Anvil }, { id: 'EQUIPMENT', icon: Cog },
  { id: 'CHEMICALS', icon: FlaskConical }, { id: 'CONSUMER', icon: ShoppingBag }, { id: 'AUTO', icon: Car }, { id: 'MOVING', icon: House },
  { id: 'OTHER', icon: Package },
];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
export const categoryIcon = (c: CargoCategory | null) => CATEGORIES.find((x) => x.id === c)?.icon ?? Package;

export const VEHICLE_KINDS: VehicleKind[] = ['TRUCK', 'SEMI', 'HITCH', 'WAGON'];
export const LOAD_MODES: LoadMode[] = ['FULL', 'PARTIAL', 'PARTIAL_OK'];
export const PRICE_UNITS: PriceUnit[] = ['TOTAL', 'PER_KM', 'PER_TON'];
export const MESSENGERS: { id: Messenger; label: string; color: string }[] = [
  { id: 'TELEGRAM', label: 'Telegram', color: '#229ed9' },
  { id: 'WHATSAPP', label: 'WhatsApp', color: '#25d366' },
  { id: 'VIBER', label: 'Viber', color: '#7360f2' },
];

/** Messenjerda yozish havolasi */
export function messengerLink(m: Messenger, phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (m === 'TELEGRAM') return `https://t.me/+${digits}`;
  if (m === 'WHATSAPP') return `https://wa.me/${digits}`;
  return `viber://chat?number=%2B${digits}`;
}

/** Transport turi rasmchasi (Della'dagi kabi: mashina / fura / tirkamali) */
export function VehicleGlyph({ kind, className }: { kind: VehicleKind; className?: string }) {
  const wheel = (x: number) => <circle key={x} cx={x} cy="19" r="2.4" fill="currentColor" />;
  return (
    <svg viewBox="0 0 64 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      {kind === 'TRUCK' && <><rect x="14" y="4" width="34" height="13" rx="1.5" /><path d="M48 8h7l4 5v4H48z" />{[20, 52].map(wheel)}</>}
      {kind === 'SEMI' && <><rect x="2" y="3" width="44" height="14" rx="1.5" /><path d="M48 8h7l4 5v4H48z" />{[8, 14, 38, 52].map(wheel)}</>}
      {kind === 'WAGON' && <><rect x="5" y="3" width="54" height="13" rx="1.5" /><path d="M2 16h60M32 3v13" />{[11, 18, 46, 53].map(wheel)}<path d="M0 22.5h64" strokeWidth="1.2" /></>}
      {kind === 'HITCH' && <><rect x="1" y="5" width="24" height="12" rx="1.5" /><path d="M25 14h3" /><rect x="28" y="5" width="20" height="12" rx="1.5" /><path d="M48 8h7l4 5v4H48z" />{[6, 19, 33, 52].map(wheel)}</>}
    </svg>
  );
}
