'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CinematicBand } from '@/components/home/CinematicBand';
import { Hero } from '@/components/home/Hero';
import { HowItWorks, PopularRoutes, ReferralBanner, StatsBand } from '@/components/home/HomeSections';
import { ListingList, useListView, ViewToggle } from '@/components/listings/ListingList';
import { Reveal } from '@/components/ui/bits';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import type { Listing, ListingType, Page, PopularRoute, Stats } from '@/lib/types';

function Latest({ type }: { type: ListingType }) {
  const { d } = useT();
  const { user, ready } = useAuth();
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useListView();
  useEffect(() => {
    if (!ready) return;
    api<Page<Listing>>('/listings', { query: { type, limit: 6 } }).then((r) => setItems(r.items)).catch(() => setItems([])).finally(() => setLoading(false));
  }, [type, ready, user?.id]);
  return (
    <Reveal className="mx-auto max-w-[1320px] px-4 pt-12 md:px-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold tracking-tight md:text-2xl">{type === 'CARGO' ? d.home.latestCargo : d.home.latestTransport}</h2>
        <div className="flex items-center gap-3">
          <ViewToggle view={view} onChange={setView} />
          <Link href={type === 'CARGO' ? '/cargo' : '/transport'} className="flex items-center gap-1 text-sm font-bold text-ocean">{d.home.showAll}</Link>
        </div>
      </div>
      <ListingList items={items} loading={loading} view={view} />
    </Reveal>
  );
}

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [routes, setRoutes] = useState<PopularRoute[]>([]);
  useEffect(() => {
    api<Stats>('/listings/stats').then(setStats).catch(() => undefined);
    api<PopularRoute[]>('/listings/popular-routes').then(setRoutes).catch(() => undefined);
  }, []);
  return (
    <>
      <Hero stats={stats} />
      <StatsBand stats={stats} />
      <CinematicBand routes={routes} />
      <Latest type="CARGO" />
      <PopularRoutes routes={routes} />
      <Latest type="TRANSPORT" />
      <HowItWorks />
      <ReferralBanner />
    </>
  );
}
