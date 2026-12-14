'use client';
import { Plus } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { api } from '@/lib/api';
import type { Listing, ListingType, Page } from '@/lib/types';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { ListingList, useListView, ViewToggle } from './ListingList';
import { emptyFilters, type Filters, filtersFromParams, filtersToQuery, SearchPanel } from './Search';

type Sort = 'new' | 'price_asc' | 'price_desc' | 'date';

/** /cargo va /transport — qidiruv natijalari */
export function ListingsPage({ type }: { type: ListingType }) {
  const { d, t } = useT();
  const { user, ready } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const err = useErrorText();
  const [filters, setFilters] = useState<Filters>(emptyFilters(type));
  const [data, setData] = useState<Page<Listing>>({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [view, setView] = useListView();
  const sort = (params.get('sort') as Sort) || 'new';

  // URL → filtrlar
  useEffect(() => { filtersFromParams(type, params).then(setFilters); }, [type, params]);

  const load = useCallback(async (page = 1) => {
    if (page === 1) setLoading(true); else setMore(true);
    try {
      const q = Object.fromEntries(params.entries());
      const r = await api<Page<Listing>>('/listings', { query: { ...q, type, page, limit: 20 } });
      setData((prev) => (page === 1 ? r : { ...r, items: [...prev.items, ...r.items] }));
    } catch (e) {
      toast(err(e), 'error');
    } finally {
      setLoading(false); setMore(false);
    }
  }, [params, type]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (ready) load(1); }, [load, ready, user?.id]);

  const go = (f: Filters, s: Sort = sort) => {
    const q = new URLSearchParams(filtersToQuery(f));
    if (s !== 'new') q.set('sort', s);
    router.push(`/${f.type === 'CARGO' ? 'cargo' : 'transport'}?${q}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-6 pt-6 md:px-8 md:pt-9">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-[30px]">{type === 'CARGO' ? d.list.titleCargo : d.list.titleTransport}</h1>
          <p className="mt-1 text-sm text-muted">{type === 'CARGO' ? d.list.subCargo : d.list.subTransport}</p>
        </div>
        <div className="hidden sm:block"><Button variant="accent" href="/new"><Plus className="size-4" />{d.nav.post}</Button></div>
      </div>
      <SearchPanel initial={filters} onSearch={(f) => go(f)} total={data.total} />
      <div className="mb-4 mt-6 flex flex-wrap items-center justify-between gap-3">
        <span className="font-display text-lg font-bold">{t('list.found', { n: data.total })}</span>
        <div className="flex items-center gap-2">
          <select value={sort} onChange={(e) => go(filters, e.target.value as Sort)} aria-label="sort"
            className="h-9 rounded-xl border border-line bg-surf px-3 text-[13px] font-semibold outline-none focus:border-ocean">
            <option value="new">{d.list.sortNew}</option><option value="price_asc">{d.list.sortPriceAsc}</option>
            <option value="price_desc">{d.list.sortPriceDesc}</option><option value="date">{d.list.sortDate}</option>
          </select>
          <ViewToggle view={view} onChange={setView} />
        </div>
      </div>
      <ListingList items={data.items} loading={loading} view={view} />
      {data.page < data.pages && (
        <div className="mt-5 flex justify-center"><Button variant="ghost" loading={more} onClick={() => load(data.page + 1)}>{d.list.loadMore}</Button></div>
      )}
    </div>
  );
}
