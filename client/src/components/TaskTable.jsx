import { Pencil, Trash2 } from 'lucide-react';
import { Avatar, DeadlineLabel, PriorityBadge } from './ui';
import { STATUS_VALUES, statusLabel } from '../utils/constants';
import { fmtDate } from '../utils/date';
import { useT } from '../i18n/LangContext';

export function StatusSelect({ task, onStatus }) {
  const { t } = useT();
  return (
    <select className={`status-select st-${task.status}`} value={task.status} onChange={(e) => onStatus(task, e.target.value)} aria-label={t('task.changeStatus')}>
      {STATUS_VALUES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
    </select>
  );
}

// Zich jadval (desktop); mobilda kartochkaga aylanadi
export default function TaskTable({ tasks, onEdit, onDelete, onStatus, showProject = true }) {
  const { t } = useT();
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>{t('task.name')}</th>
            {showProject && <th>{t('task.project')}</th>}
            <th>{t('task.status')}</th>
            <th>{t('task.priority')}</th>
            <th>{t('task.deadline')}</th>
            <th>{t('task.assignee')}</th>
            <th>{t('task.createdAt')}</th>
            <th aria-label="actions" />
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id} className={task.status === 'done' ? 'is-done' : ''}>
              <td data-label={t('task.name')} className="cell-title">
                <button className="link" onClick={() => onEdit(task)}>{task.title}</button>
                {task.description && <p className="desc">{task.description}</p>}
              </td>
              {showProject && (
                <td data-label={t('task.project')}>
                  <span className="proj-tag"><i style={{ background: task.project?.color }} />{task.project?.title}</span>
                </td>
              )}
              <td data-label={t('task.status')}><StatusSelect task={task} onStatus={onStatus} /></td>
              <td data-label={t('task.priority')}><PriorityBadge priority={task.priority} /></td>
              <td data-label={t('task.deadline')}><DeadlineLabel deadline={task.deadline} status={task.status} /></td>
              <td data-label={t('task.assignee')}>{task.assignee ? <span className="who"><Avatar user={task.assignee} size={24} />{task.assignee.name}</span> : <span className="muted">—</span>}</td>
              <td data-label={t('task.createdAt')} className="muted nowrap">{fmtDate(task.createdAt)}</td>
              <td className="actions">
                <button className="icon-btn" onClick={() => onEdit(task)} aria-label={t('common.edit')} title={t('common.edit')}><Pencil size={16} /></button>
                <button className="icon-btn danger" onClick={() => onDelete(task)} aria-label={t('common.delete')} title={t('common.delete')}><Trash2 size={16} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
