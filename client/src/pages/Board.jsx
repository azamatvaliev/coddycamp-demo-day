import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useT } from '../i18n/LangContext';
import useProjects from '../components/useProjects';
import useTasks from '../components/useTasks';
import useTaskActions from '../components/useTaskActions';
import TaskFilters, { EMPTY_FILTERS } from '../components/TaskFilters';
import KanbanBoard from '../components/KanbanBoard';
import { EmptyState, ErrorState, Skeleton } from '../components/ui';

export default function Board() {
  const { t } = useT();
  const { projects } = useProjects();
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, sort: 'priority' });
  const { tasks, loading, error, reload, apply } = useTasks(filters);
  const actions = useTaskActions({
    projects,
    defaultProject: filters.project,
    onChange: (task, action) => (action === 'status' ? apply(task, 'update') : reload()),
  });

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{t('board.title')}</h1>
          <p className="muted">{t('board.sub')}</p>
        </div>
        <button className="btn accent" onClick={() => actions.openCreate()} disabled={!projects.length}><Plus size={18} /> {t('task.add')}</button>
      </div>
      <TaskFilters filters={filters} onChange={setFilters} projects={projects} hideStatus />
      {loading && !tasks.length ? <Skeleton rows={3} /> : error ? <ErrorState message={error} onRetry={reload} /> :
        !projects.length ? <div className="card"><EmptyState title={t('board.noProjects')} text={t('board.noProjectsText')} /></div> : (
          <KanbanBoard tasks={tasks} onStatus={actions.changeStatus} onEdit={actions.openEdit} onDelete={actions.askDelete} onCreate={actions.openCreate} />
        )}
      {actions.modals}
    </div>
  );
}
