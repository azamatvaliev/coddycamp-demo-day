'use client';
import { Mail, Send } from 'lucide-react';
import { useT } from '@/context/LangContext';
import { getDoc, LEGAL_UPDATED, SUPPORT } from '@/lib/legal';
import { dateLong } from '@/lib/format';

export function LegalPage({ kind }: { kind: 'terms' | 'privacy' | 'faq' }) {
  const { d, t, lang } = useT();
  const doc = getDoc(kind, lang);
  return (
    <article className="mx-auto max-w-[780px] px-4 pb-12 pt-8 md:px-8 md:pt-12">
      <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-[38px]">{doc.title}</h1>
      {kind !== 'faq' && <p className="mt-2 text-sm text-muted">{t('legal.updated', { d: dateLong(LEGAL_UPDATED, d) })}</p>}
      <p className="mt-5 text-[16px] leading-relaxed text-ink/80">{doc.intro}</p>
      <div className="mt-8 flex flex-col gap-4">
        {doc.sections.map((s) => (
          <section key={s.h} className="rounded-[20px] border border-line bg-surf p-5 shadow-soft md:p-6">
            <h2 className="font-display text-lg font-bold">{s.h}</h2>
            {s.p.map((p) => <p key={p} className="mt-2 leading-relaxed text-ink/80">{p}</p>)}
          </section>
        ))}
      </div>
      {(SUPPORT.email || SUPPORT.telegram) && (
        <div className="mt-8 rounded-[20px] bg-surf2 p-5">
          <b className="font-display">{d.legal.contact}</b>
          <div className="mt-2 flex flex-wrap gap-4 text-sm font-semibold">
            {SUPPORT.email && <a href={`mailto:${SUPPORT.email}`} className="flex items-center gap-1.5 text-ocean"><Mail className="size-4" />{SUPPORT.email}</a>}
            {SUPPORT.telegram && <a href={`https://t.me/${SUPPORT.telegram}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[#229ed9]"><Send className="size-4" />@{SUPPORT.telegram}</a>}
          </div>
        </div>
      )}
    </article>
  );
}
