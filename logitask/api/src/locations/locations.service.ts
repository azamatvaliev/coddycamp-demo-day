import { Injectable } from '@nestjs/common';
import type { Location } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export type LocationView = {
  id: string; kind: Location['kind']; country: string; lat: number | null; lng: number | null;
  name: { uz: string; uzc: string; ru: string };
  parent: { id: string; name: { uz: string; uzc: string; ru: string } } | null;
};

/** Qidiruv uchun: kichik harf, apostrofsiz, o'zbek kirill harflari rus harflariga tenglashtiriladi */
const norm = (s: string) =>
  s.toLowerCase().replace(/[‘’`ʻʼ'ъ]/g, '')
    .replace(/ғ/g, 'г').replace(/қ/g, 'к').replace(/ў/g, 'у').replace(/ҳ/g, 'х')
    .replace(/ё/g, 'е').trim();

@Injectable()
export class LocationsService {
  private cache: (Location & { parent: Location | null })[] | null = null;

  constructor(private readonly prisma: PrismaService) {}

  /** Ma'lumotnoma kichik (≈300 qator) — xotirada saqlanadi */
  private async all() {
    if (!this.cache) this.cache = await this.prisma.location.findMany({ include: { parent: true }, orderBy: [{ sort: 'asc' }] });
    return this.cache;
  }

  static view(l: Location & { parent?: Location | null }): LocationView {
    return {
      id: l.id, kind: l.kind, country: l.country, lat: l.lat, lng: l.lng,
      name: { uz: l.nameUz, uzc: l.nameUzc, ru: l.nameRu },
      parent: l.parent ? { id: l.parent.id, name: { uz: l.parent.nameUz, uzc: l.parent.nameUzc, ru: l.parent.nameRu } } : null,
    };
  }

  /** Avtomatik takliflar: avval nom boshidan mos kelganlar, keyin ichida uchraganlar */
  async search(q: string, limit = 10): Promise<LocationView[]> {
    const all = await this.all();
    const n = norm(q);
    if (!n) return all.filter((l) => l.kind === 'REGION' || l.kind === 'COUNTRY').slice(0, limit).map((l) => LocationsService.view(l));
    const score = (l: Location) => {
      const names = [l.nameUz, l.nameUzc, l.nameRu].map(norm);
      if (names.some((x) => x === n)) return 0;
      if (names.some((x) => x.startsWith(n))) return 1;
      if (names.some((x) => x.split(/[\s-]/).some((w) => w.startsWith(n)))) return 2;
      if (names.some((x) => x.includes(n))) return 3;
      return 9;
    };
    const kindRank = { COUNTRY: 0, REGION: 1, CITY: 2, DISTRICT: 3 } as const;
    return all
      .map((l) => ({ l, s: score(l) }))
      .filter((x) => x.s < 9)
      .sort((a, b) => a.s - b.s || kindRank[a.l.kind] - kindRank[b.l.kind] || a.l.sort - b.l.sort)
      .slice(0, limit)
      .map((x) => LocationsService.view(x.l));
  }

  /** Viloyatlar + tumanlar, xorij — davlat bo'yicha */
  async tree() {
    const all = await this.all();
    const regions = all.filter((l) => l.kind === 'REGION').map((r) => ({
      ...LocationsService.view(r),
      children: all.filter((d) => d.parentId === r.id).map((d) => LocationsService.view(d)),
    }));
    const world = all.filter((l) => l.kind === 'CITY' || l.kind === 'COUNTRY').map((l) => LocationsService.view(l));
    return { regions, world };
  }

  /** Viloyat tanlansa — uning tumanlari, davlat tanlansa — shu davlatning barcha joylari qidiruvga kiradi */
  async expand(id: string): Promise<string[]> {
    const all = await this.all();
    const loc = all.find((l) => l.id === id);
    if (!loc) return [];
    if (loc.kind === 'COUNTRY') return all.filter((l) => l.country === loc.country).map((l) => l.id);
    return loc.kind === 'REGION' ? [loc.id, ...all.filter((d) => d.parentId === loc.id).map((d) => d.id)] : [loc.id];
  }

  async byIds(ids: string[]): Promise<LocationView[]> {
    const all = await this.all();
    return ids.map((id) => all.find((l) => l.id === id)).filter((l): l is NonNullable<typeof l> => !!l).map((l) => LocationsService.view(l));
  }

  async exists(id: string) {
    return (await this.all()).some((l) => l.id === id);
  }
}
