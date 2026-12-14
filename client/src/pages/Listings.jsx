import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeftRight, Loader2, Package, Plus, RotateCcw, Search, Truck } from 'lucide-react';
import { errorMessage, fieldErrors, listingApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useT } from '../i18n/LangContext';
import ListingCard from '../components/ListingCard';
import ListingForm, { CitySelect } from '../components/ListingForm';
import { ConfirmDialog, EmptyState, ErrorState, Modal, Skeleton } from '../components/ui';
import { BODY_TYPES, REGIONS } from '../utils/geo';

const EMPTY = { fromRegion: '', fromCity: '', toRegion: '', toCity: '', date: '', bodyType: '', minWeight: '', maxWeight: '' };

export default function Listings({ type }) {
  const { t } = useT();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isCargo = type === 'cargo';
  const [form, setForm] = useState(EMPTY); // panel qiymatlari
  const [query, setQuery] = useState(EMPTY); // qo'llanilgan qidiruv
  const [tab, setTab] = useState('all');
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState('');
  const [counts, setCounts] = useState(null);
  const [editing, setEditing] = useState(null); // {} — yangi, {item} — tahrir
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const load = useCallback(async (page = 1) => {
    if (page === 1) setLoading(true); else setMore(true);
    setError('');
    try {
      const r = await listingApi.list({ type, ...query, page, limit: 15, ...(tab === 'mine' ? { mine: 1 } : {}) });
      setData((d) => (page === 1 ? r : { ...r, items: [...d.items, ...r.items] }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
      setMore(false);
    }
  }, [type, query, tab]);

  useEffect(() => { load(1); }, [load]);
  useEffect(() => { listingApi.counts().then(setCounts).catch(() => {}); }, [data.total]);
  useEffect(() => { setForm(EMPTY); setQuery(EMPTY); setTab('all'); }, [type]);

  const set = (k) => (e) => {
    const val = e.target.value;
    setForm((f) => ({ ...f, [k]: val, ...(k === 'fromRegion' ? { fromCity: '' } : {}), ...(k === 'toRegion' ? { toCity: '' } : {}) }));
  };
  const swap = () => setForm((f) => ({ ...f, fromRegion: f.toRegion, fromCity: f.toCity, toRegion: f.fromRegion, toCity: f.fromCity }));
  const search = (e) => { e.preventDefault(); setQuery(form); };
  const reset = () => { setForm(EMPTY); setQuery(EMPTY); };
  const hasQuery = Object.values(query).some(Boolean);

  const openAdd = () => (user ? setEditing({}) : navigate('/login', { state: { from: `/${type}` } }));

  const submit = async (payload) => {
    try {
      if (editing.item) {
        const it = await listingApi.update(editing.item._id, payload);
        setData((d) => ({ ...d, items: d.items.map((x) => (x._id === it._id ? it : x)) }));
        toast.success(t('lst.updated'));
      } else {
        await listingApi.create(payload);
        toast.success(t('lst.created'));
        load(1);
      }
      setEditing(null);
      setServerErrors({});
    } catch (err) {
      setServerErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    }
  };

  const toggle = async (item) => {
    try {
      const it = await listingApi.update(item._id, { status: item.status === 'closed' ? 'active' : 'closed' });
      setData((d) => ({ ...d, items: d.items.map((x) => (x._id === it._id ? it : x)) }));
      toast.success(it.status === 'closed' ? t('lst.closedOk') : t('lst.reopenedOk'));
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await listingApi.remove(deleting._id);
      setData((d) => ({ ...d, total: d.total - 1, items: d.items.filter((x) => x._id !== deleting._id) }));
      toast.success(t('lst.deleted'));
      setDeleting(null);
    } catch (err) { toast.error(errorMessage(err)); } finally { setBusy(false); }
  };

  const Icon = isCargo ? Package : Truck;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{isCargo ? t('lst.cargoTitle') : t('lst.transportTitle')}</h1>
          <p className="muted">{counts ? t('lst.counters', { c: counts.cargo, t: counts.transport, d: counts.today }) : (isCargo ? t('lst.cargoSub') : t('lst.transportSub'))}</p>
        </div>
        <button className="btn accent" onClick={openAdd}><Plus size={18} /> {isCargo ? t('lst.addCargo') : t('lst.addTransport')}</button>
      </div>

      {/* Qayerdan → Qayerga qidiruv paneli */}
      <form className="search-panel route-search" onSubmit={search}>
        <h2><Search size={20} /> {isCargo ? t('lst.searchCargo') : t('lst.searchTransport')}</h2>
        <div className="rs-route">
          <div className="rs-side">
            <span className="rs-label">{t('lst.from')}</span>
            <div className="rs-pair">
              <select value={form.fromRegion} onChange={set('fromRegion')} aria-label={t('lst.from')}>
                <option value="">{t('lst.anyRegion')}</option>
                {REGIONS.map((r) => <option key={r} value={r}>{t(`region.${r}`)}</option>)}
              </select>
              <CitySelect value={form.fromCity} onChange={set('fromCity')} region={form.fromRegion} placeholder={t('lst.anyCity')} aria-label={t('lst.from')} />
            </div>
          </div>
          <button type="button" className="rs-swap" onClick={swap} title={t('lst.swap')} aria-label={t('lst.swap')}><ArrowLeftRight size={18} /></button>
          <div className="rs-side">
            <span className="rs-label">{t('lst.to')}</span>
            <div className="rs-pair">
              <select value={form.toRegion} onChange={set('toRegion')} aria-label={t('lst.to')}>
                <option value="">{t('lst.anyRegion')}</option>
                {REGIONS.map((r) => <option key={r} value={r}>{t(`region.${r}`)}</option>)}
              </select>
              <CitySelect value={form.toCity} onChange={set('toCity')} region={form.toRegion} placeholder={t('lst.anyCity')} aria-label={t('lst.to')} />
            </div>
          </div>
        </div>
        <div className="sp-fields">
          <label className="sp-field"><span>{t('lst.date')}</span><input type="date" value={form.date} onChange={set('date')} /></label>
          <label className="sp-field"><span>{t('lst.body')}</span>
            <select value={form.bodyType} onChange={set('bodyType')}>
              <option value="">{t('lst.anyBody')}</option>
              {BODY_TYPES.map((b) => <option key={b} value={b}>{t(`bodyT.${b}`)}</option>)}
            </select>
          </label>
          <label className="sp-field sm"><span>{t('lst.weightFrom')}</span><input type="number" min="0" max="100" step="0.5" value={form.minWeight} onChange={set('minWeight')} /></label>
          <label className="sp-field sm"><span>{t('lst.weightTo')}</span><input type="number" min="0" max="100" step="0.5" value={form.maxWeight} onChange={set('maxWeight')} /></label>
          <button className="btn lg sp-btn find-btn"><Search size={18} /> {t('lst.find')}</button>
          {hasQuery && <button type="button" className="btn ghost light lg" onClick={reset}><RotateCcw size={16} /> {t('lst.reset')}</button>}
        </div>
      </form>

      <div className="lst-toolbar">
        <div className="status-tabs">
          <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>{t('lst.all')}</button>
          {user && <button className={tab === 'mine' ? 'active' : ''} onClick={() => setTab('mine')}>{t('lst.mine')}</button>}
        </div>
        {!loading && <span className="muted">{t('lst.found', { n: data.total })}</span>}
      </div>

      {loading ? <Skeleton rows={5} /> : error ? <ErrorState message={error} onRetry={() => load(1)} /> : data.items.length === 0 ? (
        <div className="card">
          <EmptyState icon={Icon}
            title={tab === 'mine' ? t('lst.emptyMine') : t('lst.empty')}
            text={tab === 'mine' ? t('lst.emptyMineText') : t('lst.emptyText')}
            action={<button className="btn accent" onClick={openAdd}><Plus size={16} /> {isCargo ? t('lst.addCargo') : t('lst.addTransport')}</button>} />
        </div>
      ) : (
        <>
          <div className="lst-head" aria-hidden="true">
            <span>{t('lst.date')}</span><span>{t('lst.route')}</span><span>{t('lst.params')}</span><span>{t('lst.price')}</span><span>{t('lst.contact')}</span>
          </div>
          <ul className="lst-list">
            {data.items.map((it) => (
              <ListingCard key={it._id} item={it} onEdit={(x) => setEditing({ item: x })} onDelete={setDeleting} onToggle={toggle} />
            ))}
          </ul>
          {data.page < data.pages && (
            <button className="btn block" onClick={() => load(data.page + 1)} disabled={more}>
              {more && <Loader2 className="spin" size={16} />} {t('lst.loadMore')}
            </button>
          )}
        </>
      )}

      {editing && (
        <Modal width={720} title={editing.item ? t('lst.editTitle') : (isCargo ? t('lst.newCargo') : t('lst.newTransport'))} onClose={() => { setEditing(null); setServerErrors({}); }}>
          <ListingForm type={type} item={editing.item} serverErrors={serverErrors} onSubmit={submit} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {deleting && <ConfirmDialog title={t('lst.deleteTitle')} text={t('lst.deleteText')} busy={busy} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </div>
  );
}
