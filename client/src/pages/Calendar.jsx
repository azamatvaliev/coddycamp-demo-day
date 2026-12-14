import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useT } from '../i18n/LangContext';
import useProjects from '../components/useProjects';
import useTasks from '../components/useTasks';
import useTaskActions from '../components/useTaskActions';
import { ErrorState, PriorityBadge, StatusBadge } from '../components/ui';
import { sameDay, toInputDate, deadlineState } from '../utils/date';

// Dedlaynlar kalendari: oy ko'rinishi
export default function CalendarPage() {
  const { t } = useT();
  const { projects } = useProjects();
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(() => new Date());
  const [project, setProject] = useState('');

  const from = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const to = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0, 23, 59, 59);
  const { tasks, error, reload, apply } = useTasks({ deadlineFrom: from.toISOString(), deadlineTo: to.toISOString(), project, sort: 'deadline' }, { debounce: 0 });
  const actions = useTaskActions({
    projects,
    defaultProject: project,
    onChange: (task, action) => (action === 'status' ? apply(task, 'update') : reload()),
  });

  // Oy katakchalari (dushanbadan boshlanadi)
  const cells = useMemo(() => {
    const offset = (from.getDay() + 6) % 7;
    const start = new Date(from.getFullYear(), from.getMonth(), 1 - offset);
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [cursor]); // eslint-disable-line react-hooks/exhaustive-deps

  const byDay = useMemo(() => {
    const map = {};
    tasks.forEach((x) => { const k = toInputDate(x.deadline); (map[k] ||= []).push(x); });
    return map;
  }, [tasks]);

  const move = (n) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));
  const today = new Date();
  const dayTasks = byDay[toInputDate(selected)] || [];
  const months = t('cal.months');

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{t('cal.title')}</h1>
          <p className="muted">{t('cal.sub', { n: tasks.length })}</p>
        </div>
        <select value={project} onChange={(e) => setProject(e.target.value)} aria-label={t('task.project')} className="w-auto">
          <option value="">{t('task.allProjects')}</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
        </select>
      </div>

      <div className="cal-layout">
        <div className="card cal">
          <div className="cal-head">
            <button className="icon-btn" onClick={() => move(-1)} aria-label={t('cal.prev')}><ChevronLeft size={20} /></button>
            <h2>{months[cursor.getMonth()]} {cursor.getFullYear()}</h2>
            <button className="icon-btn" onClick={() => move(1)} aria-label={t('cal.next')}><ChevronRight size={20} /></button>
            <button className="btn ghost sm" onClick={() => { const d = new Date(); setCursor(new Date(d.getFullYear(), d.getMonth(), 1)); setSelected(d); }}>{t('cal.today')}</button>
          </div>
          <div className="cal-grid">
            {t('cal.weekdays').map((w) => <div key={w} className="cal-wd">{w}</div>)}
            {cells.map((d) => {
              const items = byDay[toInputDate(d)] || [];
              const cls = [
                'cal-cell',
                d.getMonth() !== cursor.getMonth() && 'other',
                sameDay(d, today) && 'today',
                sameDay(d, selected) && 'selected',
              ].filter(Boolean).join(' ');
              return (
                <button key={d.toISOString()} className={cls} onClick={() => setSelected(d)}>
                  <span className="cal-num">{d.getDate()}</span>
                  <div className="cal-items">
                    {items.slice(0, 3).map((x) => (
                      <span key={x._id} className={`cal-item ${x.status === 'done' ? 'done' : deadlineState(x.deadline, x.status)?.kind || ''}`} style={{ '--pc': x.project?.color }}>{x.title}</span>
                    ))}
                    {items.length > 3 && <span className="cal-more">+{items.length - 3}</span>}
                  </div>
                  {items.length > 0 && <span className="cal-dot">{items.length}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <aside className="card cal-side">
          <div className="card-title-row">
            <h3 className="card-title">{selected.getDate()} {months[selected.getMonth()]}</h3>
            <button className="btn primary sm" disabled={!projects.length} onClick={() => actions.openCreate({ deadline: selected })}><Plus size={14} /> {t('task.add')}</button>
          </div>
          {dayTasks.length === 0 ? <p className="muted">{t('cal.noTasks')}</p> : (
            <ul className="upcoming">
              {dayTasks.map((x) => (
                <li key={x._id}>
                  <button className="link" onClick={() => actions.openEdit(x)}>{x.title}</button>
                  <div className="row-meta">
                    <span className="proj-tag"><i style={{ background: x.project?.color }} />{x.project?.title}</span>
                    <StatusBadge status={x.status} />
                    <PriorityBadge priority={x.priority} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
      {actions.modals}
    </div>
  );
}
