'use client';
import { RotateCcw } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/context/LangContext';

/** Kutilmagan xato bo'lsa — butun sayt "oq ekran" bo'lib qolmaydi */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { d } = useT();
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <b className="font-display text-2xl font-bold">{d.common.error}</b>
      <p className="mt-2 text-muted">{d.errors.INTERNAL}</p>
      <Button className="mt-6" variant="accent" onClick={reset}><RotateCcw className="size-4" />{d.common.retry}</Button>
    </div>
  );
}
