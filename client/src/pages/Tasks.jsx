import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutList, ListChecks, Plus, Search, Table2 } from 'lucide-react';
import { useT } from '../i18n/LangContext';
import useProjects from '../components/useProjects';
import useTasks from '../components/useTasks';
import useTaskActions from '../components/useTaskActions';
import TaskFilters, { EMPTY_FILTERS } from '../components/TaskFilters';
import TaskTable from '../components/TaskTable';
import TaskCards from '../components/TaskCards';
import { EmptyState, ErrorState, Skeleton } from '../components/ui';
import { STATUS_VALUES, statusLabel } from '../utils/constants';

export default function Tasks() {
  const { t } = useT();
  const { projects } = useProjects();
  const [params, setParams] = useSearchParams();
  // Bosh sahifadagi qidiruv paneli filtrlarni URL orqali uzatadi
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    ...Object.fromEntries(['search', 'status', 'priority', 'project'].map((k) => [k, params.get(k) || ''])),
  }));
  const [view, setView] = useState(() => { try { return localStorage.getItem('tasksView') || 'cards'; } catch { return 'cards'; } });
  const { tasks, loading, error, reload, apply } = useTasks(filters);
  const actions = useTaskActions({
    projects,
    defaultProject: filters.project,
    onChange: (task, action) => (action === 'status' ? apply(task, 'update') : reload()),
  });
  const hasFilters = filters.search || filters.status || filters.priority || filters.project;

  // Header'dagi "+ Vazifa qo'shish" tugmasi: /tasks?new=1
  useEffect(() => {
    if (params.get('new') && projects.length) {
      actions.openCreate();
      params.delete('new');
      setParams(params, { replace: true });
    }
  }, [params, projects.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { try { localStorage.setItem('tasksView', view); } catch { /* */ } }, [view]);

  const viewSwitch = (
    <div className="seg sm">
      <button className={view === 'cards' ? 'active' : ''} onClick={() => setView('cards')} title={t('task.viewCards')}><LayoutList size={16} /></button>
      <button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')} title={t('task.viewTable')}><Table2 size={16} /></button>
    </div>
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{t('task.title')}</h1>
          <p className="muted">{loading ? t('common.loading') : t('task.found', { n: tasks.length })}</p>
        </div>
        <button className="btn accent" onClick={() => actions.openCreate()} disabled={!projects.length}><Plus size={18} /> {t('task.new')}</button>
      </div>

      <div className="status-tabs">
        <button className={!filters.status ? 'active' : ''} onClick={() => setFilters({ ...filters, status: '' })}>{t('common.all')}</button>
        {STATUS_VALUES.map((s) => (
          <button key={s} className={filters.status === s ? 'active' : ''} onClick={() => setFilters({ ...filters, status: s })}>{statusLabel(s)}</button>
        ))}
      </div>
      <TaskFilters filters={filters} onChange={setFilters} projects={projects} hideStatus extra={viewSwitch} />

      {loading && !tasks.length ? <Skeleton rows={5} /> : error ? <ErrorState message={error} onRetry={reload} /> : tasks.length === 0 ? (
        <div className="card">
          {hasFilters
            ? <EmptyState icon={Search} title={t('task.nothing')} text={t('task.nothingText')} />
            : <EmptyState icon={ListChecks} title={t('task.empty')} text={projects.length ? t('task.emptyText') : t('task.firstProject')} />}
        </div>
      ) : view === 'table' ? (
        <TaskTable tasks={tasks} onStatus={actions.changeStatus} onEdit={actions.openEdit} onDelete={actions.askDelete} />
      ) : (
        <TaskCards tasks={tasks} onStatus={actions.changeStatus} onEdit={actions.openEdit} onDelete={actions.askDelete} />
      )}
      {actions.modals}
    </div>
  );
}
