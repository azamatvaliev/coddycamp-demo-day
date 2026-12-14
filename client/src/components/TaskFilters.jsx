import { Search, X } from 'lucide-react';
import { PRIORITY_VALUES, STATUS_VALUES, priorityLabel, statusLabel } from '../utils/constants';
import { useT } from '../i18n/LangContext';

export const EMPTY_FILTERS = { search: '', status: '', priority: '', project: '', sort: 'newest' };

export default function TaskFilters({ filters, onChange, projects, hideStatus, hideProject, extra }) {
  const { t } = useT();
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value });
  const active = filters.search || filters.status || filters.priority || (!hideProject && filters.project);
  return (
    <div className="filters">
      <div className="search">
        <Search size={16} />
        <input placeholder={t('task.searchPh')} value={filters.search} onChange={set('search')} maxLength={100} />
        {filters.search && <button className="icon-btn sm" onClick={() => onChange({ ...filters, search: '' })} aria-label={t('common.clear')}><X size={14} /></button>}
      </div>
      {!hideProject && (
        <select value={filters.project} onChange={set('project')} aria-label={t('task.project')}>
          <option value="">{t('task.allProjects')}</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
        </select>
      )}
      {!hideStatus && (
        <select value={filters.status} onChange={set('status')} aria-label={t('task.status')}>
          <option value="">{t('task.allStatuses')}</option>
          {STATUS_VALUES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      )}
      <select value={filters.priority} onChange={set('priority')} aria-label={t('task.priority')}>
        <option value="">{t('task.allPriorities')}</option>
        {PRIORITY_VALUES.map((p) => <option key={p} value={p}>{priorityLabel(p)}</option>)}
      </select>
      <select value={filters.sort} onChange={set('sort')} aria-label="Sort">
        <option value="newest">{t('task.sortNewest')}</option>
        <option value="oldest">{t('task.sortOldest')}</option>
        <option value="deadline">{t('task.sortDeadline')}</option>
        <option value="priority">{t('task.sortPriority')}</option>
        <option value="title">{t('task.sortTitle')}</option>
      </select>
      {active && (
        <button className="btn ghost sm" onClick={() => onChange({ ...EMPTY_FILTERS, project: hideProject ? filters.project : '' })}>
          <X size={14} /> {t('common.clear')}
        </button>
      )}
      {extra}
    </div>
  );
}
