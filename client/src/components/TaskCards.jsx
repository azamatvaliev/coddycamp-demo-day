import { ArrowRight, Pencil, Trash2, User } from 'lucide-react';
import { Avatar, PriorityBadge } from './ui';
import { StatusSelect } from './TaskTable';
import { deadlineState, fmtShort } from '../utils/date';
import { useT } from '../i18n/LangContext';

// Della e'lonlari uslubidagi ro'yxat: sana | marshrut (loyiha → vazifa) | parametrlar
export default function TaskCards({ tasks, onEdit, onDelete, onStatus, showProject = true, compact }) {
  const { t } = useT();
  return (
    <ul className={`listing ${compact ? 'compact' : ''}`}>
      {tasks.map((task) => {
        const dl = deadlineState(task.deadline, task.status);
        return (
          <li key={task._id} className={`lcard ${task.status === 'done' ? 'is-done' : ''} ${dl?.kind === 'overdue' ? 'is-overdue' : ''}`} style={{ '--pc': task.project?.color }}>
            <div className="lcard-dates">
              <span className="d-from">{fmtShort(task.createdAt)}</span>
              <ArrowRight size={14} />
              <span className={`d-to ${dl ? `dl-${dl.kind}` : ''}`}>{task.deadline ? fmtShort(task.deadline) : '—'}</span>
              {dl && dl.kind !== 'ok' && <small className={`dl-${dl.kind}`}>{dl.text}</small>}
            </div>

            <div className="lcard-main">
              {showProject && task.project && (
                <span className="lcard-route"><i />{task.project.title}</span>
              )}
              <button className="lcard-title" onClick={() => onEdit(task)}>{task.title}</button>
              {task.description && !compact && <p className="desc">{task.description}</p>}
            </div>

            <div className="lcard-params">
              <PriorityBadge priority={task.priority} />
              {onStatus && <StatusSelect task={task} onStatus={onStatus} />}
              <span className="who">
                {task.assignee ? <><Avatar user={task.assignee} size={22} /><span>{task.assignee.name}</span></>
                  : <><User size={15} className="muted" /><span className="muted">{t('task.unassigned')}</span></>}
              </span>
            </div>

            {onDelete && (
              <div className="lcard-actions">
                <button className="icon-btn" onClick={() => onEdit(task)} aria-label={t('common.edit')} title={t('common.edit')}><Pencil size={16} /></button>
                <button className="icon-btn danger" onClick={() => onDelete(task)} aria-label={t('common.delete')} title={t('common.delete')}><Trash2 size={16} /></button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
