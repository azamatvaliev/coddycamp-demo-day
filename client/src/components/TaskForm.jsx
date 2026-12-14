import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Field } from './ui';
import { PRIORITY_VALUES, STATUS_VALUES, priorityLabel, statusLabel } from '../utils/constants';
import { toInputDate } from '../utils/date';
import { useT } from '../i18n/LangContext';

export default function TaskForm({ task, projects, defaultProject, defaultStatus, defaultDeadline, onSubmit, onCancel, serverErrors = {} }) {
  const { t } = useT();
  const [values, setValues] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || defaultStatus || 'todo',
    priority: task?.priority || 'medium',
    deadline: toInputDate(task?.deadline || defaultDeadline),
    project: task?.project?._id || task?.project || defaultProject || projects[0]?._id || '',
    assignee: task?.assignee?._id || '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const allErrors = { ...serverErrors, ...errors };

  const selectedProject = projects.find((p) => p._id === values.project);
  const people = selectedProject ? [selectedProject.owner, ...(selectedProject.members || [])].filter(Boolean) : [];

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value, ...(k === 'project' ? { assignee: '' } : {}) }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  // Frontend validatsiyasi (backend ham alohida tekshiradi)
  const validate = () => {
    const e = {};
    if (values.title.trim().length < 2) e.title = t('v.title2');
    else if (values.title.length > 150) e.title = t('v.titleMax');
    if (values.description.length > 2000) e.description = t('v.descMax');
    if (!values.project) e.project = t('v.project');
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
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
        // Tanlangan kun oxirida (23:59) tugaydi
        deadline: values.deadline ? new Date(`${values.deadline}T23:59:00`).toISOString() : null,
        assignee: values.assignee || null,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="form">
      <Field label={`${t('task.name')} *`} error={allErrors.title}>
        <input value={values.title} onChange={set('title')} placeholder={t('task.namePh')} autoFocus maxLength={150} />
      </Field>
      <Field label={t('task.desc')} error={allErrors.description} hint={`${values.description.length}/2000`}>
        <textarea rows={3} value={values.description} onChange={set('description')} placeholder={t('task.descPh')} maxLength={2000} />
      </Field>
      <div className="grid-2">
        <Field label={`${t('task.project')} *`} error={allErrors.project}>
          <select value={values.project} onChange={set('project')}>
            {!projects.length && <option value="">{t('task.firstProject')}</option>}
            {projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
          </select>
        </Field>
        <Field label={t('task.assignee')} error={allErrors.assignee}>
          <select value={values.assignee} onChange={set('assignee')}>
            <option value="">{t('task.unassigned')}</option>
            {people.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
          </select>
        </Field>
        <Field label={t('task.status')} error={allErrors.status}>
          <select value={values.status} onChange={set('status')}>
            {STATUS_VALUES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </Field>
        <Field label={t('task.priority')} error={allErrors.priority}>
          <select value={values.priority} onChange={set('priority')}>
            {PRIORITY_VALUES.map((p) => <option key={p} value={p}>{priorityLabel(p)}</option>)}
          </select>
        </Field>
        <Field label={t('task.deadline')} error={allErrors.deadline}>
          <input type="date" value={values.deadline} onChange={set('deadline')} />
        </Field>
      </div>
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel} disabled={busy}>{t('common.cancel')}</button>
        <button type="submit" className="btn primary" disabled={busy || !projects.length}>
          {busy && <Loader2 className="spin" size={16} />} {task ? t('common.save') : t('common.create')}
        </button>
      </div>
    </form>
  );
}
