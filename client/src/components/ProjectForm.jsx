import { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { Field } from './ui';
import { PROJECT_COLORS } from '../utils/constants';
import { useT } from '../i18n/LangContext';

export default function ProjectForm({ project, onSubmit, onCancel, serverErrors = {} }) {
  const { t } = useT();
  const [values, setValues] = useState({
    title: project?.title || '',
    description: project?.description || '',
    color: project?.color || PROJECT_COLORS[0],
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const allErrors = { ...serverErrors, ...errors };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (values.title.trim().length < 2) errs.title = t('v.title2');
    if (values.title.length > 100) errs.title = t('v.titleMax');
    if (values.description.length > 1000) errs.description = t('v.descMax');
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="form">
      <Field label={`${t('proj.name')} *`} error={allErrors.title}>
        <input value={values.title} autoFocus maxLength={100} placeholder={t('proj.namePh')}
          onChange={(e) => { setValues({ ...values, title: e.target.value }); setErrors({}); }} />
      </Field>
      <Field label={t('proj.desc')} error={allErrors.description}>
        <textarea rows={3} value={values.description} maxLength={1000} placeholder={t('proj.descPh')}
          onChange={(e) => setValues({ ...values, description: e.target.value })} />
      </Field>
      <div className="field">
        <span className="field-label">{t('proj.color')}</span>
        <div className="color-picker">
          {PROJECT_COLORS.map((c) => (
            <button type="button" key={c} style={{ background: c }} aria-label={c}
              className={values.color === c ? 'active' : ''} onClick={() => setValues({ ...values, color: c })}>
              {values.color === c && <Check size={14} color="#fff" />}
            </button>
          ))}
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel} disabled={busy}>{t('common.cancel')}</button>
        <button type="submit" className="btn primary" disabled={busy}>
          {busy && <Loader2 className="spin" size={16} />} {project ? t('common.save') : t('common.create')}
        </button>
      </div>
    </form>
  );
}
