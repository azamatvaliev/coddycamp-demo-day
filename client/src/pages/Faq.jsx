import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ChevronDown, Clock, HelpCircle, Loader2, Mail, MapPin, MessageSquare, Phone, Search, Send } from 'lucide-react';
import { errorMessage, fieldErrors, feedbackApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useT } from '../i18n/LangContext';
import { EmptyState, Field } from '../components/ui';

const CATS = ['all', 'start', 'projects', 'team', 'account'];
const TOPICS = ['general', 'account', 'projects', 'bug', 'other'];

function AskForm() {
  const { t } = useT();
  const { user } = useAuth();
  const [v, setV] = useState({ name: user?.name || '', email: user?.email || '', topic: 'general', message: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (v.name.trim().length < 2) errs.name = t('v.name');
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) errs.email = t('v.email');
    if (v.message.trim().length < 10) errs.message = t('faq.msgMin');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await feedbackApi.send({ ...v, name: v.name.trim(), email: v.email.trim(), message: v.message.trim() });
      toast.success(t('faq.sent'));
      setV({ ...v, message: '' });
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="grid-2">
        <Field label={t('faq.name')} error={errors.name}><input value={v.name} onChange={set('name')} maxLength={50} autoComplete="name" /></Field>
        <Field label={t('faq.email')} error={errors.email}><input type="email" value={v.email} onChange={set('email')} autoComplete="email" /></Field>
      </div>
      <Field label={t('faq.topic')}>
        <select value={v.topic} onChange={set('topic')}>
          {TOPICS.map((x) => <option key={x} value={x}>{t(`faq.topics.${x}`)}</option>)}
        </select>
      </Field>
      <Field label={t('faq.message')} error={errors.message} hint={`${v.message.length}/2000`}>
        <textarea rows={4} value={v.message} onChange={set('message')} placeholder={t('faq.messagePh')} maxLength={2000} />
      </Field>
      <button className="btn accent lg" disabled={busy}>{busy ? <Loader2 className="spin" size={18} /> : <Send size={18} />} {t('faq.send')}</button>
    </form>
  );
}

export default function Faq() {
  const { t } = useT();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState(0);
  const items = t('faq.items');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items
      .map((it, i) => ({ ...it, i }))
      .filter((it) => (cat === 'all' || it.c === cat) && (!s || `${it.q} ${it.a}`.toLowerCase().includes(s)));
  }, [items, q, cat]);

  return (
    <div className="page faq-page">
      <section className="faq-hero">
        <span className="faq-hero-icon"><HelpCircle size={30} /></span>
        <h1>{t('faq.title')}</h1>
        <p>{t('faq.sub')}</p>
        <div className="faq-search">
          <Search size={20} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('faq.searchPh')} aria-label={t('common.search')} />
        </div>
      </section>

      <div className="faq-cats">
        {CATS.map((c) => (
          <button key={c} className={cat === c ? 'active' : ''} onClick={() => setCat(c)}>{t(`faq.cats.${c}`)}</button>
        ))}
      </div>

      <div className="faq-layout">
        <div className="faq-list">
          {filtered.length === 0 ? (
            <div className="card"><EmptyState icon={Search} title={t('faq.notFound')} text={t('faq.notFoundText')} /></div>
          ) : filtered.map((it) => (
            <div key={it.i} className={`faq-item ${open === it.i ? 'open' : ''}`}>
              <button className="faq-q" onClick={() => setOpen(open === it.i ? -1 : it.i)} aria-expanded={open === it.i}>
                <span>{it.q}</span>
                <ChevronDown size={20} />
              </button>
              {open === it.i && <div className="faq-a">{it.a}</div>}
            </div>
          ))}
        </div>

        <aside className="faq-side">
          <div className="card" id="ask">
            <h3 className="card-title"><MessageSquare size={18} /> {t('faq.askTitle')}</h3>
            <p className="muted xs" style={{ marginTop: -8, marginBottom: 14 }}>{t('faq.askSub')}</p>
            <AskForm />
          </div>
          <div className="card contacts" id="contacts">
            <h3 className="card-title">{t('faq.contacts')}</h3>
            <ul>
              <li><Phone size={16} /><div><small>{t('faq.phone')}</small><b>+998 71 200-00-00</b></div></li>
              <li><Mail size={16} /><div><small>{t('faq.mail')}</small><b>support@logitask.uz</b></div></li>
              <li><Clock size={16} /><div><small>{t('faq.hours')}</small><b>{t('faq.hoursVal')}</b></div></li>
              <li><MapPin size={16} /><div><small>{t('faq.address')}</small><b>{t('faq.addressVal')}</b></div></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
