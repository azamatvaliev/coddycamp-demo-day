import { useState } from 'react';
import { Calendar, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { Avatar, DeadlineLabel, PriorityBadge } from './ui';
import { SHORT, STATUS_VALUES, statusLabel } from '../utils/constants';
import { useT } from '../i18n/LangContext';

// Kanban: HTML5 Drag & Drop (desktop) + mobil uchun status tugmalari
export default function KanbanBoard({ tasks, onStatus, onEdit, onDelete, onCreate, showProject = true }) {
  const { t } = useT();
  const [dragId, setDragId] = useState(null);
  const [over, setOver] = useState(null);

  const drop = (status) => (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || dragId;
    const task = tasks.find((x) => x._id === id);
    setOver(null);
    setDragId(null);
    if (task) onStatus(task, status);
  };

  return (
    <div className="kanban">
      {STATUS_VALUES.map((col) => {
        const items = tasks.filter((x) => x.status === col);
        return (
          <section
            key={col}
            className={`kanban-col col-${col} ${over === col ? 'over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOver(col); }}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(null)}
            onDrop={drop(col)}
          >
            <header>
              <span className="col-title"><i />{statusLabel(col)}</span>
              <span className="count">{items.length}</span>
              {onCreate && (
                <button className="icon-btn sm" onClick={() => onCreate({ status: col })} aria-label={t('task.add')}><Plus size={16} /></button>
              )}
            </header>
            <div className="kanban-list">
              {items.length === 0 && <div className="kanban-empty">{t('board.dropHere')}</div>}
              {items.map((task) => (
                <article
                  key={task._id}
                  className={`kcard ${dragId === task._id ? 'dragging' : ''}`}
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', task._id); e.dataTransfer.effectAllowed = 'move'; setDragId(task._id); }}
                  onDragEnd={() => { setDragId(null); setOver(null); }}
                >
                  <div className="kcard-top">
                    <PriorityBadge priority={task.priority} />
                    <GripVertical size={16} className="grip" />
                  </div>
                  <button className="kcard-title link" onClick={() => onEdit(task)}>{task.title}</button>
                  {task.description && <p className="desc">{task.description}</p>}
                  {showProject && task.project && (
                    <span className="proj-tag"><i style={{ background: task.project.color }} />{task.project.title}</span>
                  )}
                  <div className="kcard-foot">
                    <span className="kcard-dl"><Calendar size={14} /><DeadlineLabel deadline={task.deadline} status={task.status} /></span>
                    {task.assignee && <Avatar user={task.assignee} size={24} />}
                  </div>
                  <div className="kcard-actions">
                    <div className="move-btns">
                      {STATUS_VALUES.filter((s) => s !== task.status).map((s) => (
                        <button key={s} className="chip" onClick={() => onStatus(task, s)}>→ {SHORT[s]}</button>
                      ))}
                    </div>
                    <button className="icon-btn sm" onClick={() => onEdit(task)} aria-label={t('common.edit')}><Pencil size={14} /></button>
                    <button className="icon-btn sm danger" onClick={() => onDelete(task)} aria-label={t('common.delete')}><Trash2 size={14} /></button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
