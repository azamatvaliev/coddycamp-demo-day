'use client';
import { LayoutGrid, PackageSearch, Rows3 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useT } from '@/context/LangContext';
import type { Listing } from '@/lib/types';
import { Empty, Skeleton } from '../ui/bits';
import { ListingCard, ListingRow } from './ListingCard';

const VIEW_KEY = 'lt_view';

export function useListView() {
  const [view, setView] = useState<'table' | 'cards'>('table');
  useEffect(() => { try { const v = localStorage.getItem(VIEW_KEY); if (v === 'cards' || v === 'table') setView(v); } catch { /* */ } }, []);
  const set = (v: 'table' | 'cards') => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* */ } };
  return [view, set] as const;
}

export function ViewToggle({ view, onChange }: { view: 'table' | 'cards'; onChange: (v: 'table' | 'cards') => void }) {
  const { d } = useT();
  return (
    <div className="hidden rounded-xl border border-line bg-surf p-1 lg:flex">
      {([['table', Rows3, d.list.viewTable], ['cards', LayoutGrid, d.list.viewCards]] as const).map(([v, I, label]) => (
        <button key={v} onClick={() => onChange(v)} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition ${view === v ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
          <I className="size-4" />{label}
        </button>
      ))}
    </div>
  );
}

/** E'lonlar ro'yxati: kompyuterda jadval yoki kartochka, telefonda doim kartochka */
export function ListingList({ items, loading, view, empty }: { items: Listing[]; loading: boolean; view: 'table' | 'cards'; empty?: React.ReactNode }) {
  const { d } = useT();
  if (loading && !items.length) return <div className="flex flex-col gap-2.5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[74px]" />)}</div>;
  if (!items.length) return <div className="rounded-3xl border border-line bg-surf">{empty ?? <Empty icon={<PackageSearch className="size-8" />} title={d.list.empty} text={d.list.emptyText} />}</div>;
  return (
    <>
      {view === 'table' && (
        <div className="hidden overflow-hidden rounded-2xl border border-line bg-surf lg:block">
          <div className="grid grid-cols-[84px_minmax(0,1.7fr)_minmax(0,1.2fr)_minmax(0,.9fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto] gap-4 border-b border-line bg-surf2/70 px-5 py-2.5 text-xs font-semibold text-muted">
            <span>{d.list.colDate}</span><span>{d.list.colRoute}</span><span>{d.list.colCargo}</span><span>{d.list.colBody}</span><span>{d.list.colPrice}</span><span>{d.list.colCompany}</span><span className="w-[120px]" />
          </div>
          <div className="divide-y divide-line">{items.map((l) => <ListingRow key={l.id} l={l} />)}</div>
        </div>
      )}
      <div className={`grid gap-3 sm:grid-cols-2 lg:gap-4 xl:grid-cols-3 ${view === 'table' ? 'lg:hidden' : ''}`}>
        {items.map((l) => <ListingCard key={l.id} l={l} />)}
      </div>
    </>
  );
}
