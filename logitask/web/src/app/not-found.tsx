'use client';
import { Home, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/context/LangContext';

export default function NotFound() {
  const { d } = useT();
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <b className="text-ocean font-display text-[96px] font-extrabold leading-none tracking-tight">404</b>
      <h1 className="mt-3 font-display text-2xl font-bold">{d.search.notFound}</h1>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Button variant="accent" href="/"><Home className="size-4" />Fast Logistika</Button>
        <Button variant="ghost" href="/cargo"><Search className="size-4" />{d.nav.cargo}</Button>
      </div>
    </div>
  );
}
