import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, Bell, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { statsApi } from '../api/client';
import { fmtDateTime } from '../utils/date';
import { useT } from '../i18n/LangContext';

// Yaqinlashayotgan dedlaynlar haqida bildirishnomalar (har 60 soniyada yangilanadi)
export default function Notifications() {
  const { t } = useT();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const shown = useRef(false);
  const location = useLocation();

  useEffect(() => {
    let alive = true;
    const load = () => statsApi.notifications().then((n) => {
      if (!alive) return;
      setItems(n);
      if (!shown.current && n.length) {
        shown.current = true;
        const overdue = n.filter((x) => x.type === 'overdue').length;
        toast(t('notif.toast', { n: n.length }) + (overdue ? t('notif.toastOverdue', { n: overdue }) : ''), { icon: '⏰', duration: 5000 });
      }
    }).catch(() => {});
    load();
    const id = setInterval(load, 60000);
    return () => { alive = false; clearInterval(id); };
  }, [location.pathname, t]);

  useEffect(() => {
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="dropdown" ref={ref}>
      <button className="hdr-btn" onClick={() => setOpen(!open)} aria-label={t('top.notifications')} title={t('top.notifications')}>
        <Bell size={20} />
        {items.length > 0 && <span className="bubble">{items.length > 9 ? '9+' : items.length}</span>}
      </button>
      {open && (
        <div className="dropdown-menu notif-menu">
          <div className="dropdown-head">{t('notif.title')}</div>
          {items.length === 0 ? (
            <p className="muted pad">{t('notif.empty')}</p>
          ) : (
            <ul>
              {items.map((n) => (
                <li key={n._id} className={`notif ${n.type}`}>
                  {n.type === 'overdue' ? <AlertCircle size={18} /> : <Clock size={18} />}
                  <div>
                    <Link to={`/projects/${n.project?._id}`} onClick={() => setOpen(false)}>{n.task.title}</Link>
                    <small>{n.project?.title} · {n.type === 'overdue' ? t('notif.overdue') : t('notif.due')}: {fmtDateTime(n.deadline)}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
