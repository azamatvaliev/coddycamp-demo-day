import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Columns3, List, Loader2, LogOut, Pencil, Plus, Trash2, UserPlus, X, Search } from 'lucide-react';
import { errorMessage, fieldErrors, projectApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useT } from '../i18n/LangContext';
import useTasks from '../components/useTasks';
import useTaskActions from '../components/useTaskActions';
import TaskFilters, { EMPTY_FILTERS } from '../components/TaskFilters';
import TaskCards from '../components/TaskCards';
import KanbanBoard from '../components/KanbanBoard';
import ProjectForm from '../components/ProjectForm';
import { Avatar, ConfirmDialog, EmptyState, ErrorState, Modal, Skeleton, Spinner } from '../components/ui';
import { roleLabel } from '../utils/constants';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [pError, setPError] = useState('');
  const [view, setView] = useState(() => { try { return localStorage.getItem('projectView') || 'list'; } catch { return 'list'; } });
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, project: id });
  const [editOpen, setEditOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // 'delete' | 'leave'
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [memberBusy, setMemberBusy] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const loadProject = useCallback(async () => {
    setPError('');
    try { setProject(await projectApi.get(id)); } catch (err) { setPError(errorMessage(err)); }
  }, [id]);
  useEffect(() => { loadProject(); setFilters((f) => ({ ...f, project: id })); }, [id, loadProject]);

  const { tasks, loading, error, reload, apply } = useTasks(filters);
  const actions = useTaskActions({
    projects: project ? [project] : [],
    defaultProject: id,
    onChange: (task, action) => {
      if (action === 'status') apply(task, 'update');
      else reload();
      loadProject();
    },
  });

  useEffect(() => { try { localStorage.setItem('projectView', view); } catch { /* */ } }, [view]);

  if (pError) return <ErrorState message={pError} onRetry={loadProject} />;
  if (!project) return <Spinner />;

  const isOwner = project.owner._id === user._id;

  const saveProject = async (data) => {
    try {
      setProject(await projectApi.update(id, data));
      setEditOpen(false);
      toast.success(t('proj.updated'));
    } catch (err) {
      setServerErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    }
  };

  const doConfirm = async () => {
    setBusy(true);
    try {
      if (confirm === 'delete') {
        await projectApi.remove(id);
        toast.success(t('proj.deleted'));
      } else {
        await projectApi.removeMember(id, user._id);
        toast.success(t('proj.left'));
      }
      navigate('/projects');
    } catch (err) {
      toast.error(errorMessage(err));
      setBusy(false);
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return toast.error(t('v.email'));
    setMemberBusy(true);
    try {
      setProject({ ...project, ...(await projectApi.addMember(id, email.trim())) });
      setEmail('');
      toast.success(t('proj.memberAdded'));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setMemberBusy(false);
    }
  };

  const removeMember = async (m) => {
    try {
      setProject({ ...project, ...(await projectApi.removeMember(id, m._id)) });
      toast.success(t('proj.memberRemoved', { n: m.name }));
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const tc = project.taskCounts || { total: 0, done: 0 };
  const pct = tc.total ? Math.round((tc.done / tc.total) * 100) : 0;
  const hasFilters = filters.search || filters.status || filters.priority;

  return (
    <div className="page">
      <Link to="/projects" className="back"><ArrowLeft size={16} /> {t('nav.projects')}</Link>
      <div className="project-hero" style={{ '--pc': project.color }}>
        <div>
          <h1>{project.title}</h1>
          {project.description && <p>{project.description}</p>}
          <div className="hero-meta">
            <span>{t('proj.owner')}: <b>{project.owner.name}</b></span>
            <span>{t('proj.tasksPct', { n: tc.total, p: pct })}</span>
          </div>
          <div className="bar"><i style={{ width: `${pct}%`, background: project.color }} /></div>
        </div>
        <div className="hero-actions">
          {isOwner ? (
            <>
              <button className="btn ghost" onClick={() => setEditOpen(true)}><Pencil size={16} /> {t('common.edit')}</button>
              <button className="btn ghost danger" onClick={() => setConfirm('delete')}><Trash2 size={16} /> {t('common.delete')}</button>
            </>
          ) : (
            <button className="btn ghost danger" onClick={() => setConfirm('leave')}><LogOut size={16} /> {t('proj.leave')}</button>
          )}
        </div>
      </div>

      <div className="detail-grid">
        <div>
          <div className="toolbar">
            <div className="seg">
              <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}><List size={16} /> {t('proj.list')}</button>
              <button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}><Columns3 size={16} /> {t('proj.kanban')}</button>
            </div>
            <button className="btn accent" onClick={() => actions.openCreate()}><Plus size={18} /> {t('task.add')}</button>
          </div>
          <TaskFilters filters={filters} onChange={setFilters} projects={[]} hideProject hideStatus={view === 'board'} />

          {loading && !tasks.length ? <Skeleton /> : error ? <ErrorState message={error} onRetry={reload} /> : tasks.length === 0 ? (
            <div className="card">
              {hasFilters
                ? <EmptyState icon={Search} title={t('proj.noMatch')} text={t('proj.noMatchText')} />
                : <EmptyState title={t('proj.noTasks')} text={t('proj.noTasksText')}
                    action={<button className="btn primary" onClick={() => actions.openCreate()}><Plus size={16} /> {t('task.add')}</button>} />}
            </div>
          ) : view === 'board' ? (
            <KanbanBoard tasks={tasks} showProject={false} onStatus={actions.changeStatus} onEdit={actions.openEdit} onDelete={actions.askDelete} onCreate={actions.openCreate} />
          ) : (
            <TaskCards tasks={tasks} showProject={false} onStatus={actions.changeStatus} onEdit={actions.openEdit} onDelete={actions.askDelete} />
          )}
        </div>

        <aside className="card members">
          <h3 className="card-title">{t('proj.team', { n: project.members.length + 1 })}</h3>
          <ul>
            <li><Avatar user={project.owner} size={34} /><div><b>{project.owner.name}</b><small>{project.owner.company || roleLabel(project.owner.role)}</small></div><span className="role">{t('proj.owner')}</span></li>
            {project.members.map((m) => (
              <li key={m._id}>
                <Avatar user={m} size={34} />
                <div><b>{m.name}</b><small>{m.email}</small></div>
                {isOwner && <button className="icon-btn sm danger" onClick={() => removeMember(m)} aria-label={t('common.delete')}><X size={14} /></button>}
              </li>
            ))}
          </ul>
          {isOwner && (
            <form className="add-member" onSubmit={addMember}>
              <input type="email" placeholder={t('proj.invitePh')} value={email} onChange={(e) => setEmail(e.target.value)} />
              <button className="btn primary" disabled={memberBusy} aria-label="add">{memberBusy ? <Loader2 className="spin" size={16} /> : <UserPlus size={16} />}</button>
            </form>
          )}
          <p className="muted xs">{t('proj.teamHint')}</p>
        </aside>
      </div>

      {editOpen && (
        <Modal title={t('proj.editTitle')} onClose={() => setEditOpen(false)}>
          <ProjectForm project={project} serverErrors={serverErrors} onSubmit={saveProject} onCancel={() => setEditOpen(false)} />
        </Modal>
      )}
      {confirm && (
        <ConfirmDialog busy={busy} onConfirm={doConfirm} onClose={() => setConfirm(null)}
          title={confirm === 'delete' ? t('proj.deleteTitle') : t('proj.leave')}
          confirmText={confirm === 'delete' ? t('common.delete') : t('proj.leaveBtn')}
          text={confirm === 'delete' ? t('proj.deleteText', { t: project.title, n: tc.total }) : t('proj.leaveText')} />
      )}
      {actions.modals}
    </div>
  );
}
