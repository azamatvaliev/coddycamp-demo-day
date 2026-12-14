import type { Listing, Location, User } from '@prisma/client';
import { publicView } from '../auth/user-view';
import { LocationsService } from '../locations/locations.service';
import { num } from '../common/util';

export type ListingWithRels = Listing & {
  from: Location & { parent: Location | null };
  to: (Location & { parent: Location | null }) | null;
  from2?: (Location & { parent: Location | null }) | null;
  to2?: (Location & { parent: Location | null }) | null;
  owner: User;
  _count?: { conversations: number };
};

export const LISTING_INCLUDE = {
  from: { include: { parent: true } },
  to: { include: { parent: true } },
  from2: { include: { parent: true } },
  to2: { include: { parent: true } },
  owner: true,
  _count: { select: { conversations: true } },
} as const;

/**
 * E'lonni tashqariga chiqarish. Telefon faqat tizimga kirganlarga ko'rinadi.
 */
export function listingView(
  l: ListingWithRels,
  viewerId: string | null,
  ratings: Map<string, { avg: number | null; count: number }>,
) {
  const isMine = viewerId === l.ownerId;
  const now = new Date();
  return {
    id: l.id, type: l.type, status: l.status,
    isExpired: l.expiresAt < now,
    from: LocationsService.view(l.from), to: l.to ? LocationsService.view(l.to) : null,
    from2: l.from2 ? LocationsService.view(l.from2) : null, to2: l.to2 ? LocationsService.view(l.to2) : null,
    dateFrom: l.dateFrom, dateTo: l.dateTo, cargoName: l.cargoName, category: l.category, bodyType: l.bodyType,
    vehicleKind: l.vehicleKind, trucks: l.trucks, loadMode: l.loadMode, hasGps: l.hasGps, priceUnit: l.priceUnit,
    size: l.lengthM || l.widthM || l.heightM ? { l: num(l.lengthM), w: num(l.widthM), h: num(l.heightM) } : null,
    weightT: num(l.weightT), volumeM3: num(l.volumeM3), price: num(l.price), currency: l.currency, payment: l.payment,
    note: l.note, views: l.views, shares: l.shares, conversations: l._count?.conversations ?? 0,
    isBoosted: !!l.boostedUntil && l.boostedUntil > now, boostedUntil: l.boostedUntil,
    createdAt: l.createdAt, expiresAt: l.expiresAt, isMine,
    owner: { ...publicView(l.owner), rating: ratings.get(l.ownerId) ?? { avg: null, count: 0 } },
    contactName: viewerId ? l.contactName : null,
    contactPhone: viewerId ? l.contactPhone : null,
    messengers: viewerId ? l.messengers : [],
    humanitarian: l.humanitarian, options: l.options, optionValues: (l.optionValues ?? {}) as Record<string, string>,
    contactHidden: !viewerId,
  };
}
