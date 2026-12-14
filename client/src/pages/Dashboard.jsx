import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Truck, AlertTriangle, ArrowRight, CheckCircle2, Clock, FolderKanban, ListChecks, Loader, Plus, Search, Users } from 'lucide-react';
import { errorMessage, listingApi, statsApi, taskApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useT } from '../i18n/LangContext';
import { DeadlineLabel, EmptyState, ErrorState, PriorityBadge, Skeleton } from '../components/ui';
import { PRIORITY_VALUES, STATUS_VALUES, priorityLabel, statusLabel } from '../utils/constants';
import useProjects from '../components/useProjects';
import useTaskActions from '../components/useTaskActions';
import TaskCards from '../components/TaskCards';

function Counter({ icon: Icon, label, value, tone, sub }) {
  return (
    <div className={`counter tone-${tone}`}>
      <span className="counter-icon"><Icon size={20} /></span>
      <div>
        <div className="counter-value">{value}</div>
        <div className="counter-label">{label}</div>
        {sub && <div className="counter-sub">{sub}</div>}
      </div>
    </div>
  );
}

function Ring({ value, label }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="ring" role="img" aria-label={`${value}%`}>
      <circle cx="60" cy="60" r={r} className="ring-bg" />
      <circle cx="60" cy="60" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} />
      <text x="60" y="60" textAnchor="middle" className="ring-val">{value}%</text>
      <text x="60" y="78" textAnchor="middle" className="ring-lbl">{label}</text>
    </svg>
  );
}

// Della uslubidagi qidiruv paneli
function SearchPanel({ projects }) {
  const { t } = useT();
  const navigate = useNavigate();
  const [q, setQ] = useState({ search: '', project: '', status: '', priority: '' });
  const set = (k) => (e) => setQ({ ...q, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v));
    navigate(`/tasks?${params}`);
  };
  return (
    <form className="search-panel" onSubmit={submit}>
      <h2><Search size={20} /> {t('dash.searchTitle')}</h2>
      <div className="sp-fields">
        <label className="sp-field grow">
          <span>{t('task.name')}</span>
          <input value={q.search} onChange={set('search')} placeholder={t('dash.searchPh')} />
        </label>
        <label className="sp-field">
          <span>{t('task.project')}</span>
          <select value={q.project} onChange={set('project')}>
            <option value="">{t('dash.anyProject')}</option>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
          </select>
        </label>
        <label className="sp-field">
          <span>{t('task.status')}</span>
          <select value={q.status} onChange={set('status')}>
            <option value="">{t('dash.anyStatus')}</option>
            {STATUS_VALUES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </label>
        <label className="sp-field">
          <span>{t('task.priority')}</span>
          <select value={q.priority} onChange={set('priority')}>
            <option value="">{t('dash.anyPriority')}</option>
            {PRIORITY_VALUES.map((p) => <option key={p} value={p}>{priorityLabel(p)}</option>)}
          </select>
        </label>
        <button className="btn accent lg sp-btn"><Search size={18} /> {t('common.find')}</button>
      </div>
    </form>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useT();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [error, setError] = useState('');
  const { projects } = useProjects();
  const [market, setMarket] = useState(null);
  useEffect(() => { listingApi.counts().then(setMarket).catch(() => {}); }, []);

  const load = useCallback(async () => {
    setError('');
    try {
      const [s, active, latest] = await Promise.all([
        statsApi.stats(),
        taskApi.list({ status: 'todo,in_progress', sort: 'deadline' }),
        taskApi.list({ sort: 'newest' }),
      ]);
      setStats(s);
      setUpcoming(active.filter((x) => x.deadline).slice(0, 5));
      setRecent(latest.slice(0, 6));
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const actions = useTaskActions({ projects, onChange: load });

  if (error) return <ErrorState message={error} onRetry={load} />;

  const s = stats?.tasks;
  const maxCreated = Math.max(1, ...(stats?.created || []).map((d) => d.count));
  const wd = t('dash.weekdays');

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{t('dash.hello', { name: user?.name?.split(' ')[0] })} 👋</h1>
          <p className="muted">{t('dash.sub')}</p>
        </div>
      </div>

      <SearchPanel projects={projects} />

      <div className="market">
        <Link to="/cargo" className="market-card">
          <span className="market-icon"><Package size={24} /></span>
          <span><b>{t('lst.cargoTitle')}</b><small>{t('lst.cargoSub')}</small></span>
          <span className="market-num">{market?.cargo ?? '…'}</span>
          <ArrowRight size={18} />
        </Link>
        <Link to="/transport" className="market-card">
          <span className="market-icon"><Truck size={24} /></span>
          <span><b>{t('lst.transportTitle')}</b><small>{t('lst.transportSub')}</small></span>
          <span className="market-num">{market?.transport ?? '…'}</span>
          <ArrowRight size={18} />
        </Link>
      </div>

      {!stats ? <Skeleton rows={3} /> : (
        <>
          <div className="counters">
            <Counter icon={FolderKanban} label={t('dash.projects')} value={stats.projects.total} tone="blue" sub={t('dash.ownShared', { a: stats.projects.owned, b: stats.projects.shared })} />
            <Counter icon={ListChecks} label={t('dash.total')} value={s.total} tone="slate" />
            <Counter icon={Loader} label={t('dash.inProgress')} value={s.in_progress} tone="amber" />
            <Counter icon={CheckCircle2} label={t('dash.done')} value={s.done} tone="green" />
            <Counter icon={AlertTriangle} label={t('dash.overdue')} value={s.overdue} tone="red" sub={t('dash.soon', { n: s.dueSoon })} />
          </div>

          {s.total === 0 ? (
            <div className="card">
              <EmptyState icon={FolderKanban} title={t('dash.emptyTitle')} text={t('dash.emptyText')}
                action={<Link to="/projects" className="btn primary"><Plus size={16} /> {t('dash.createProject')}</Link>} />
            </div>
          ) : (
            <div className="dash-layout">
              <section className="dash-main">
                <div className="section-head">
                  <h2>{t('dash.recent')}</h2>
                  <Link to="/tasks" className="link sm">{t('dash.all')} <ArrowRight size={14} /></Link>
                </div>
                <TaskCards tasks={recent} onEdit={actions.openEdit} onDelete={actions.askDelete} onStatus={actions.changeStatus} compact />

                <div className="dash-charts">
                  <div className="card">
                    <h3 className="card-title">{t('dash.byPriority')}</h3>
                    <div className="bars">
                      {PRIORITY_VALUES.map((p) => (
                        <div key={p} className="bar-row">
                          <span>{priorityLabel(p)}</span>
                          <div className="bar"><i className={`pr-bg-${p}`} style={{ width: `${(stats.priority[p] / s.total) * 100}%` }} /></div>
                          <b>{stats.priority[p]}</b>
                        </div>
                      ))}
                    </div>
                    <h3 className="card-title mt">{t('dash.last7')}</h3>
                    <div className="mini-chart">
                      {stats.created.map((d) => (
                        <div key={d.date} className="mc-col" title={`${d.date}: ${d.count}`}>
                          <span className="mc-val">{d.count || ''}</span>
                          <i style={{ height: `${(d.count / maxCreated) * 100}%` }} />
                          <small>{wd[new Date(d.date).getDay()]}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-title-row">
                      <h3 className="card-title">{t('dash.progress')}</h3>
                      <Link to="/projects" className="link sm">{t('dash.all')}</Link>
                    </div>
                    <ul className="proj-progress">
                      {stats.perProject.map((p) => {
                        const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
                        return (
                          <li key={p._id}>
                            <div className="pp-row">
                              <Link to={`/projects/${p._id}`} className="pp-title"><i style={{ background: p.color }} />{p.title}</Link>
                              <small className="muted">{p.done}/{p.total} · {pct}%</small>
                            </div>
                            <div className="bar"><i style={{ width: `${pct}%`, background: p.color }} /></div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </section>

              <aside className="dash-side">
                <div className="card">
                  <h3 className="card-title">{t('dash.completion')}</h3>
                  <div className="ring-wrap">
                    <Ring value={s.completionRate} label={t('dash.completed')} />
                    <ul className="legend">
                      {STATUS_VALUES.map((st) => (
                        <li key={st}><i className={`lg-${st}`} />{statusLabel(st)}<b>{s[st]}</b></li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="card">
                  <div className="card-title-row">
                    <h3 className="card-title"><Clock size={16} /> {t('dash.upcoming')}</h3>
                  </div>
                  {upcoming.length === 0 ? <p className="muted">{t('dash.noDeadlines')}</p> : (
                    <ul className="upcoming">
                      {upcoming.map((task) => (
                        <li key={task._id}>
                          <button className="link" onClick={() => actions.openEdit(task)}>{task.title}</button>
                          <div className="row-meta">
                            <PriorityBadge priority={task.priority} />
                            <DeadlineLabel deadline={task.deadline} status={task.status} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="promo">
                  <Users size={28} />
                  <h3>{t('dash.promoTitle')}</h3>
                  <p>{t('dash.promoText')}</p>
                  <Link to="/projects" className="btn accent">{t('dash.promoBtn')} <ArrowRight size={16} /></Link>
                </div>
              </aside>
            </div>
          )}
        </>
      )}
      {actions.modals}
    </div>
  );
}
