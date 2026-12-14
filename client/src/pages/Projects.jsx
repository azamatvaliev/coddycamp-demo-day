import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FolderKanban, MoreVertical, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { errorMessage, fieldErrors, projectApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useT } from '../i18n/LangContext';
import useProjects from '../components/useProjects';
import ProjectForm from '../components/ProjectForm';
import { Avatar, ConfirmDialog, EmptyState, ErrorState, Modal, Skeleton } from '../components/ui';
import { fmtDate } from '../utils/date';
import { statusLabel } from '../utils/constants';

export default function Projects() {
  const { user } = useAuth();
  const { t } = useT();
  const { projects, setProjects, loading, error, reload } = useProjects();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // {} — yangi, {project} — tahrir
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [menuId, setMenuId] = useState(null);

  const filtered = useMemo(
    () => projects.filter((p) => p.title.toLowerCase().includes(search.trim().toLowerCase())),
    [projects, search]
  );

  const submit = async (data) => {
    try {
      if (editing.project) {
        const p = await projectApi.update(editing.project._id, data);
        setProjects((list) => list.map((x) => (x._id === p._id ? p : x)));
        toast.success(t('proj.updated'));
      } else {
        const p = await projectApi.create(data);
        setProjects((list) => [p, ...list]);
        toast.success(t('proj.created'));
      }
      setEditing(null);
      setServerErrors({});
    } catch (err) {
      setServerErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const r = await projectApi.remove(deleting._id);
      setProjects((list) => list.filter((x) => x._id !== deleting._id));
      toast.success(t('proj.deletedWith', { n: r.deletedTasks }));
      setDeleting(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{t('proj.title')}</h1>
          <p className="muted">{t('proj.count', { n: projects.length })}</p>
        </div>
        <button className="btn accent" onClick={() => setEditing({})}><Plus size={18} /> {t('proj.new')}</button>
      </div>

      <div className="filters">
        <div className="search">
          <Search size={16} />
          <input placeholder={t('proj.searchPh')} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? <Skeleton rows={3} /> : error ? <ErrorState message={error} onRetry={reload} /> : filtered.length === 0 ? (
        <div className="card">
          {search ? (
            <EmptyState icon={Search} title={t('proj.notFound')} text={t('proj.notFoundText', { q: search })} />
          ) : (
            <EmptyState icon={FolderKanban} title={t('proj.empty')} text={t('proj.emptyText')}
              action={<button className="btn primary" onClick={() => setEditing({})}><Plus size={16} /> {t('dash.createProject')}</button>} />
          )}
        </div>
      ) : (
        <div className="project-grid">
          {filtered.map((p) => {
            const isOwner = p.owner?._id === user._id;
            const pct = p.taskCounts.total ? Math.round((p.taskCounts.done / p.taskCounts.total) * 100) : 0;
            return (
              <article key={p._id} className="pcard" style={{ '--pc': p.color }}>
                <div className="pcard-head">
                  <Link to={`/projects/${p._id}`} className="pcard-title">{p.title}</Link>
                  {isOwner ? (
                    <div className="dropdown">
                      <button className="icon-btn" onClick={() => setMenuId(menuId === p._id ? null : p._id)} aria-label="menu"><MoreVertical size={18} /></button>
                      {menuId === p._id && (
                        <div className="dropdown-menu sm" onMouseLeave={() => setMenuId(null)}>
                          <button onClick={() => { setMenuId(null); setEditing({ project: p }); }}><Pencil size={15} /> {t('common.edit')}</button>
                          <button className="danger" onClick={() => { setMenuId(null); setDeleting(p); }}><Trash2 size={15} /> {t('common.delete')}</button>
                        </div>
                      )}
                    </div>
                  ) : <span className="tag-shared" title={`${t('proj.owner')}: ${p.owner?.name}`}><Users size={13} /> {t('proj.shared')}</span>}
                </div>
                <p className="pcard-desc">{p.description || <span className="muted">{t('common.noDescription')}</span>}</p>
                <div className="pcard-counts">
                  {['todo', 'in_progress', 'done'].map((s) => (
                    <span key={s} className={`pc-${s}`}><b>{p.taskCounts[s]}</b>{statusLabel(s)}</span>
                  ))}
                </div>
                <div className="pcard-progress">
                  <div className="bar"><i style={{ width: `${pct}%`, background: p.color }} /></div>
                  <b>{pct}%</b>
                </div>
                <div className="pcard-foot">
                  <div className="avatars">
                    {[p.owner, ...p.members].slice(0, 4).map((m) => <Avatar key={m._id} user={m} size={26} />)}
                    {p.members.length > 3 && <span className="avatar more">+{p.members.length - 3}</span>}
                  </div>
                  <small className="muted">{fmtDate(p.createdAt)}</small>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing && (
        <Modal title={editing.project ? t('proj.editTitle') : t('proj.new')} onClose={() => { setEditing(null); setServerErrors({}); }}>
          <ProjectForm project={editing.project} serverErrors={serverErrors} onSubmit={submit} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog title={t('proj.deleteTitle')} busy={busy} onConfirm={remove} onClose={() => setDeleting(null)}
          text={t('proj.deleteText', { t: deleting.title, n: deleting.taskCounts.total })} />
      )}
    </div>
  );
}
