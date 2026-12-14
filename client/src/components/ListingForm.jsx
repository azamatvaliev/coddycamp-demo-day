import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Field } from './ui';
import { useT } from '../i18n/LangContext';
import { useAuth } from '../context/AuthContext';
import { BODY_TYPES, CURRENCIES, PAYMENTS, REGIONS, citiesOf } from '../utils/geo';
import { toInputDate } from '../utils/date';

// Shaharni mintaqalar bo'yicha guruhlangan ro'yxatdan tanlash
export function CitySelect({ value, onChange, region, placeholder, ...rest }) {
  const { t, lang } = useT();
  const regions = region ? [region] : REGIONS;
  return (
    <select value={value} onChange={onChange} {...rest}>
      <option value="">{placeholder}</option>
      {regions.map((r) => (
        <optgroup key={r} label={t(`region.${r}`)}>
          {citiesOf(r).map((c) => <option key={c.id} value={c.id}>{c[lang]} ({c.c})</option>)}
        </optgroup>
      ))}
    </select>
  );
}

export default function ListingForm({ type, item, onSubmit, onCancel, serverErrors = {} }) {
  const { t } = useT();
  const { user } = useAuth();
  const isCargo = type === 'cargo';
  const [v, setV] = useState({
    from: item?.from?.city || '', to: item?.to?.city || '',
    dateFrom: toInputDate(item?.dateFrom || new Date()), dateTo: toInputDate(item?.dateTo),
    cargoName: item?.cargoName || '', bodyType: item?.bodyType || 'tent',
    weight: item?.weight ?? '', volume: item?.volume ?? '', price: item?.price ?? '',
    currency: item?.currency || 'UZS', payment: item?.payment || 'negotiable',
    contactName: item?.contactName ?? user?.name ?? '', contactPhone: item?.contactPhone ?? user?.phone ?? '', note: item?.note || '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const se = Object.fromEntries(Object.entries(serverErrors).map(([k, m]) => [k.replace('.city', ''), m]));
  const all = { ...se, ...errors };
  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); };

  const validate = () => {
    const e = {};
    if (!v.from) e.from = t('lst.vRoute');
    if (!v.to) e.to = t('lst.vRoute');
    if (v.from && v.from === v.to) e.to = t('lst.vSame');
    if (!v.dateFrom) e.dateFrom = t('lst.vDate');
    if (v.dateTo && v.dateTo < v.dateFrom) e.dateTo = t('lst.vDateTo');
    if (isCargo && v.cargoName.trim().length < 2) e.cargoName = t('lst.vName');
    const w = Number(v.weight);
    if (!v.weight || Number.isNaN(w) || w < 0.1 || w > 100) e.weight = t('lst.vWeight');
    if (v.volume !== '' && (Number.isNaN(Number(v.volume)) || v.volume < 0 || v.volume > 200)) e.volume = t('lst.vVolume');
    if (v.price !== '' && (Number.isNaN(Number(v.price)) || v.price < 0)) e.price = t('lst.vPrice');
    if (!/^\+?[\d\s()-]{7,20}$/.test(v.contactPhone.trim())) e.contactPhone = t('v.phone');
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await onSubmit({
        type,
        from: { city: v.from }, to: { city: v.to },
        dateFrom: v.dateFrom, dateTo: v.dateTo || null,
        cargoName: isCargo ? v.cargoName.trim() : '',
        bodyType: v.bodyType, weight: Number(v.weight),
        volume: v.volume === '' ? null : Number(v.volume),
        price: v.price === '' ? null : Number(v.price),
        currency: v.currency, payment: v.payment,
        contactName: v.contactName.trim(), contactPhone: v.contactPhone.trim(), note: v.note.trim(),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <fieldset>
        <legend>1. {t('lst.stepRoute')}</legend>
        <div className="grid-2">
          <Field label={`${t('lst.from')} *`} error={all.from}><CitySelect value={v.from} onChange={set('from')} placeholder={t('lst.vRoute')} /></Field>
          <Field label={`${t('lst.to')} *`} error={all.to}><CitySelect value={v.to} onChange={set('to')} placeholder={t('lst.vRoute')} /></Field>
          <Field label={`${t('lst.dateFrom')} *`} error={all.dateFrom}><input type="date" value={v.dateFrom} onChange={set('dateFrom')} /></Field>
          <Field label={t('lst.dateTo')} error={all.dateTo}><input type="date" value={v.dateTo} min={v.dateFrom} onChange={set('dateTo')} /></Field>
        </div>
      </fieldset>

      <fieldset>
        <legend>2. {t('lst.stepCargo')}</legend>
        {isCargo && (
          <Field label={`${t('lst.cargoName')} *`} error={all.cargoName}>
            <input value={v.cargoName} onChange={set('cargoName')} placeholder={t('lst.cargoNamePh')} maxLength={100} />
          </Field>
        )}
        <div className="grid-3">
          <Field label={`${t('lst.body')} *`} error={all.bodyType}>
            <select value={v.bodyType} onChange={set('bodyType')}>{BODY_TYPES.map((b) => <option key={b} value={b}>{t(`bodyT.${b}`)}</option>)}</select>
          </Field>
          <Field label={`${isCargo ? t('lst.weight') : t('lst.capacity')} *`} error={all.weight}>
            <input type="number" inputMode="decimal" step="0.1" min="0.1" max="100" value={v.weight} onChange={set('weight')} />
          </Field>
          <Field label={t('lst.volume')} error={all.volume}>
            <input type="number" inputMode="decimal" step="1" min="0" max="200" value={v.volume} onChange={set('volume')} />
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend>3. {t('lst.stepContact')}</legend>
        <div className="grid-3">
          <Field label={t('lst.price')} error={all.price}>
            <input type="number" inputMode="numeric" min="0" value={v.price} onChange={set('price')} placeholder={t('lst.priceNeg')} />
          </Field>
          <Field label={t('lst.currency')}>
            <select value={v.currency} onChange={set('currency')}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
          </Field>
          <Field label={t('lst.payment')}>
            <select value={v.payment} onChange={set('payment')}>{PAYMENTS.map((p) => <option key={p} value={p}>{t(`pay.${p}`)}</option>)}</select>
          </Field>
        </div>
        <div className="grid-2">
          <Field label={t('lst.contactName')} error={all.contactName}><input value={v.contactName} onChange={set('contactName')} maxLength={50} /></Field>
          <Field label={`${t('lst.phone')} *`} error={all.contactPhone}><input type="tel" value={v.contactPhone} onChange={set('contactPhone')} placeholder="+998" maxLength={20} /></Field>
        </div>
        <Field label={t('lst.note')} error={all.note} hint={`${v.note.length}/500`}>
          <textarea rows={2} value={v.note} onChange={set('note')} placeholder={t('lst.notePh')} maxLength={500} />
        </Field>
      </fieldset>

      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel} disabled={busy}>{t('common.cancel')}</button>
        <button className="btn accent" disabled={busy}>{busy && <Loader2 className="spin" size={16} />} {item ? t('common.save') : t('lst.publish')}</button>
      </div>
    </form>
  );
}
