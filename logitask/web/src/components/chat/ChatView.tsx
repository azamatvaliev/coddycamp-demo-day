'use client';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CheckCheck, MessageSquare, Package, Search, Send, Star, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, Empty, Skeleton } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { useErrorText, useT } from '@/context/LangContext';
import { useSocket } from '@/context/SocketContext';
import { api } from '@/lib/api';
import { hm, locName, money } from '@/lib/format';
import type { Conversation, Message } from '@/lib/types';

function dayLabel(iso: string, d: ReturnType<typeof useT>['d']) {
  const x = new Date(iso), n = new Date();
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(x, n)) return d.chat.today;
  if (same(x, new Date(n.getTime() - 86_400_000))) return d.chat.yesterday;
  return `${x.getDate()} ${d.months[x.getMonth()]}`;
}

function ConversationList({ items, activeId, typing }: { items: Conversation[] | null; activeId?: string; typing: Set<string> }) {
  const { d, lang } = useT();
  const [q, setQ] = useState('');
  const list = useMemo(() => (items ?? []).filter((c) => !q || `${c.other.name} ${c.other.company ?? ''} ${locName(c.listing.from, lang)} ${c.listing.to ? locName(c.listing.to, lang) : ''}`.toLowerCase().includes(q.toLowerCase())), [items, q, lang]);
  return (
    <aside className="flex min-h-0 flex-col border-r border-line bg-surf">
      <div className="border-b border-line p-4">
        <h1 className="font-display text-xl font-extrabold">{d.chat.title}</h1>
        <label className="mt-3 flex h-10 items-center gap-2 rounded-xl border border-line bg-surf2 px-3 text-muted focus-within:border-ocean">
          <Search className="size-4" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.chat.searchPh} className="w-full bg-transparent text-sm text-ink outline-none" />
        </label>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {!items ? <div className="flex flex-col gap-2 p-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          : list.length === 0 ? <Empty icon={<MessageSquare className="size-7" />} title={d.chat.empty} text={d.chat.emptyText} />
          : list.map((c) => (
            <Link key={c.id} href={`/chat/${c.id}`} className={clsx('flex gap-3 border-b border-line px-4 py-3.5 transition', c.id === activeId ? 'bg-[color-mix(in_srgb,var(--color-ocean)_7%,white)] shadow-[inset_3px_0_0_var(--color-ocean)]' : 'hover:bg-surf2')}>
              <span className="relative"><Avatar name={c.other.name} src={c.other.avatarUrl} size={44} />{c.other.online && <i className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-surf bg-green-500" />}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2"><b className="truncate text-sm">{c.other.company || c.other.name}</b><small className="shrink-0 text-[11px] text-muted">{c.lastMessage ? hm(c.lastMessage.createdAt) : ''}</small></span>
                <span className="flex items-center justify-between gap-2">
                  <span className={clsx('truncate text-[13px]', c.unread ? 'font-semibold text-ink' : 'text-muted')}>{typing.has(c.id) ? <i className="not-italic text-ocean">{d.chat.typing}</i> : c.lastMessage?.body ?? '—'}</span>
                  {c.unread > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ocean px-1.5 text-[11px] font-bold text-white">{c.unread}</span>}
                </span>
                <small className="mt-0.5 flex items-center gap-1 truncate text-[11.5px] font-semibold text-ocean">{locName(c.listing.from, lang)}<ArrowRight className="size-3" />{c.listing.to ? locName(c.listing.to, lang) : '…'}</small>
              </span>
            </Link>
          ))}
      </div>
    </aside>
  );
}

function RateBox({ conv, onRated }: { conv: Conversation; onRated: (stars: number) => void }) {
  const { d } = useT();
  const toast = useToast();
  const err = useErrorText();
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  if (conv.rating?.mine) return <div className="mx-4 mb-3 flex items-center gap-2 rounded-2xl bg-surf2 px-4 py-2.5 text-[13px] text-muted">{d.chat.yourRating}: <span className="text-[#f5a400]">{'★'.repeat(conv.rating.mine)}</span></div>;
  if (!conv.rating?.canRate) return null;
  const send = async () => {
    setBusy(true);
    try { await api('/ratings', { body: { conversationId: conv.id, stars, comment: comment.trim() || undefined } }); toast(d.chat.rated); onRated(stars); }
    catch (e) { toast(err(e), 'error'); } finally { setBusy(false); }
  };
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-4 mb-3 rounded-2xl border border-gold/40 bg-[color-mix(in_srgb,var(--color-gold)_8%,white)] p-3.5">
      <b className="text-sm">{d.chat.rateTitle}</b><p className="text-xs text-muted">{d.chat.rateHint}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => <button key={i} onMouseEnter={() => setHover(i)} onClick={() => setStars(i)} aria-label={`${i}`}><Star className={clsx('size-7 transition', (hover || stars) >= i ? 'fill-[#f5a400] text-[#f5a400]' : 'text-line')} /></button>)}
        </div>
        {stars > 0 && <><input value={comment} onChange={(e) => setComment(e.target.value)} maxLength={300} className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surf px-3 text-sm outline-none focus:border-ocean" />
          <Button size="sm" loading={busy} onClick={send}><Check className="size-4" /></Button></>}
      </div>
    </motion.div>
  );
}

function Thread({ id, onActivity }: { id: string; onActivity: () => void }) {
  const { d, lang } = useT();
  const { user } = useAuth();
  const { socket, refreshUnread } = useSocket();
  const toast = useToast();
  const err = useErrorText();
  const router = useRouter();
  const [conv, setConv] = useState<Conversation | null>(null);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTypingEmit = useRef(0);

  const toBottom = (smooth = true) => requestAnimationFrame(() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }));
  const markRead = useCallback(() => { api(`/conversations/${id}/read`, { method: 'POST' }).then(() => { refreshUnread(); onActivity(); }).catch(() => undefined); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setConv(null); setMsgs([]);
    api<Conversation>(`/conversations/${id}`).then(setConv).catch(() => router.replace('/chat'));
    api<{ items: Message[]; hasMore: boolean }>(`/conversations/${id}/messages`).then((r) => { setMsgs(r.items); setHasMore(r.hasMore); toBottom(false); markRead(); });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!socket) return;
    const onMsg = (m: Message) => {
      if (m.conversationId !== id) return;
      setMsgs((x) => (x.some((y) => y.id === m.id) ? x : [...x, m]));
      setOtherTyping(false); toBottom();
      if (m.senderId !== user?.id) { markRead(); api<Conversation>(`/conversations/${id}`).then(setConv).catch(() => undefined); }
    };
    const onRead = (e: { conversationId: string }) => { if (e.conversationId === id) setMsgs((x) => x.map((m) => (m.senderId === user?.id && !m.readAt ? { ...m, readAt: new Date().toISOString() } : m))); };
    const onTyping = (e: { conversationId: string }) => {
      if (e.conversationId !== id) return;
      setOtherTyping(true); clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setOtherTyping(false), 3000);
    };
    socket.on('message', onMsg); socket.on('read', onRead); socket.on('typing', onTyping);
    return () => { socket.off('message', onMsg); socket.off('read', onRead); socket.off('typing', onTyping); };
  }, [socket, id, user?.id, markRead]);

  const older = async () => {
    const r = await api<{ items: Message[]; hasMore: boolean }>(`/conversations/${id}/messages`, { query: { before: msgs[0]?.createdAt } });
    setMsgs((x) => [...r.items, ...x]); setHasMore(r.hasMore);
  };
  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true); setText('');
    try {
      const m = await api<Message>(`/conversations/${id}/messages`, { body: { body } });
      setMsgs((x) => (x.some((y) => y.id === m.id) ? x : [...x, m])); toBottom(); onActivity();
      if (!conv?.rating?.canRate) api<Conversation>(`/conversations/${id}`).then(setConv).catch(() => undefined);
    } catch (e) { setText(body); toast(err(e), 'error'); } finally { setSending(false); }
  };
  const onType = (v: string) => {
    setText(v);
    if (socket && Date.now() - lastTypingEmit.current > 1500) { socket.emit('typing', { conversationId: id }); lastTypingEmit.current = Date.now(); }
  };

  if (!conv) return <div className="flex flex-col gap-3 p-6"><Skeleton className="h-14" /><Skeleton className="h-64" /></div>;
  const l = conv.listing;
  let lastDay = '';
  return (
    <section className="flex min-h-0 min-w-0 flex-col bg-bg">
      <header className="flex items-center gap-3 border-b border-line bg-surf px-3 py-2.5 md:px-5">
        <Link href="/chat" className="grid size-9 place-items-center rounded-xl text-ocean md:hidden" aria-label={d.common.back}><ArrowLeft className="size-5" /></Link>
        <Link href={`/u/${conv.other.id}`} className="relative"><Avatar name={conv.other.name} src={conv.other.avatarUrl} size={42} />{conv.other.online && <i className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-surf bg-green-500" />}</Link>
        <div className="min-w-0 flex-1"><b className="block truncate">{conv.other.company || conv.other.name}</b>
          <small className={clsx('text-xs', otherTyping ? 'text-ocean' : conv.other.online ? 'text-ok' : 'text-muted')}>{otherTyping ? d.chat.typing : conv.other.online ? d.chat.online : d.roles[conv.other.role]}</small></div>
        <Button size="sm" variant="ghost" href={`/u/${conv.other.id}`} className="hidden sm:inline-flex"><User className="size-4" />{d.chat.profile}</Button>
      </header>
      <Link href={`/listing/${l.id}`} className="flex items-center gap-2.5 border-b border-line bg-[linear-gradient(90deg,color-mix(in_srgb,var(--color-gold)_9%,white),white)] px-4 py-2.5 text-[13px] md:px-5">
        <span className="grid size-6 place-items-center rounded-md bg-[color-mix(in_srgb,var(--color-gold)_22%,white)] text-[#9a7a35]"><Package className="size-3.5" /></span>
        <b className="flex items-center gap-1 truncate">{locName(l.from, lang)}<ArrowRight className="size-3.5 text-aqua" />{l.to ? locName(l.to, lang) : '…'}</b>
        <span className="hidden truncate text-muted sm:inline">· {l.cargoName ?? d.type.TRANSPORT} · {l.weightT} {d.common.t}</span>
        <b className="ml-auto shrink-0 text-deep">{money(l.price, l.currency, d) ?? d.list.negotiable}</b>
      </Link>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 md:px-6">
        {hasMore && <div className="mb-3 text-center"><button onClick={older} className="text-xs font-semibold text-ocean">↑ {d.list.loadMore}</button></div>}
        <AnimatePresence initial={false}>
          {msgs.map((m) => {
            const mine = m.senderId === user?.id;
            const day = dayLabel(m.createdAt, d);
            const showDay = day !== lastDay; lastDay = day;
            return (
              <div key={m.id}>
                {showDay && <div className="my-3 text-center"><span className="rounded-full border border-line bg-surf px-3 py-1 text-xs text-muted">{day}</span></div>}
                <motion.div initial={{ opacity: 0, y: 10, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .35, ease: [0.2, 0.8, 0.2, 1] }}
                  className={clsx('mb-1.5 flex', mine ? 'justify-end' : 'justify-start')}>
                  <div className={clsx('max-w-[82%] whitespace-pre-wrap break-words rounded-[18px] px-3.5 py-2 text-[14.5px] leading-relaxed md:max-w-[62%]',
                    mine ? 'rounded-br-md bg-ocean text-white' : 'rounded-bl-md border border-line bg-surf')}>
                    {m.body}
                    <span className={clsx('ml-2 inline-flex translate-y-0.5 items-center gap-0.5 text-[10.5px]', mine ? 'text-white/70' : 'text-muted')}>{hm(m.createdAt)}{mine && (m.readAt ? <CheckCheck className="size-3.5" /> : <Check className="size-3.5" />)}</span>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </AnimatePresence>
        {otherTyping && <div className="typing mt-1 inline-flex gap-1 rounded-[18px] rounded-bl-md border border-line bg-surf px-4 py-3"><i /><i /><i /></div>}
      </div>
      <RateBox conv={conv} onRated={(s) => setConv({ ...conv, rating: { mine: s, canRate: false } })} />
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-line bg-surf px-3 pb-3 pt-3 md:px-5">
        <textarea value={text} onChange={(e) => onType(e.target.value)} rows={1} maxLength={2000} placeholder={d.chat.placeholder}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-line bg-surf2 px-3.5 py-2.5 text-[15px] outline-none focus:border-ocean" />
        <Button type="submit" disabled={!text.trim()} loading={sending} className="size-11 shrink-0 !px-0" aria-label="send"><Send className="size-5" /></Button>
      </form>
    </section>
  );
}

/** Chat sahifasi: kompyuterda ro'yxat + suhbat, telefonda alohida */
export function ChatView({ activeId }: { activeId?: string }) {
  const { d } = useT();
  const { user, ready } = useAuth();
  const { socket } = useSocket();
  const router = useRouter();
  const [items, setItems] = useState<Conversation[] | null>(null);
  const [typing, setTyping] = useState<Set<string>>(new Set());

  useEffect(() => { if (ready && !user) router.replace(`/auth?next=/chat${activeId ? `/${activeId}` : ''}`); }, [ready, user, activeId, router]);
  const load = useCallback(() => { api<Conversation[]>('/conversations').then(setItems).catch(() => setItems([])); }, []);
  useEffect(() => { if (user) load(); }, [user?.id, load]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!socket) return;
    const onMsg = () => load();
    const onTyping = (e: { conversationId: string }) => {
      setTyping((s) => new Set(s).add(e.conversationId));
      setTimeout(() => setTyping((s) => { const n = new Set(s); n.delete(e.conversationId); return n; }), 3000);
    };
    socket.on('message', onMsg); socket.on('typing', onTyping);
    return () => { socket.off('message', onMsg); socket.off('typing', onTyping); };
  }, [socket, load]);

  if (!user) return null;
  return (
    <div className="mx-auto grid h-[calc(100dvh-64px-76px)] max-w-[1320px] grid-cols-1 md:h-[calc(100dvh-70px)] md:grid-cols-[340px_minmax(0,1fr)] lg:border-x lg:border-line">
      <div className={clsx('min-h-0 min-w-0', activeId ? 'hidden md:grid' : 'grid')}><ConversationList items={items} activeId={activeId} typing={typing} /></div>
      {activeId ? <Thread id={activeId} onActivity={load} /> : (
        <div className="hidden place-items-center bg-bg md:grid"><Empty icon={<MessageSquare className="size-8" />} title={d.chat.select} text={d.chat.emptyText} /></div>
      )}
    </div>
  );
}
