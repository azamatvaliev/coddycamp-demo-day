import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { HelpCircle, MoreHorizontal, Package, Truck as TruckIcon, Columns3, FolderKanban, LayoutDashboard, ListChecks, LogOut, Moon, Phone, Plus, Sun, Truck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useT } from '../i18n/LangContext';
import { roleLabel } from '../utils/constants';
import Notifications from './Notifications';
import { Avatar, LangSwitch } from './ui';

const NAV = [
  { to: '/', key: 'dashboard', icon: LayoutDashboard, end: true },
  { to: '/cargo', key: 'cargo', icon: Package, label: 'nav2.cargo' },
  { to: '/transport', key: 'transport', icon: TruckIcon, label: 'nav2.transport' },
  { to: '/projects', key: 'projects', icon: FolderKanban },
  { to: '/tasks', key: 'tasks', icon: ListChecks },
  { to: '/board', key: 'board', icon: Columns3 },
];

export function Logo({ light }) {
  return (
    <Link to="/" className={`logo ${light ? 'light' : ''}`}>
      <span className="logo-mark"><Truck size={20} /></span>
      <span className="logo-text">Logi<b>Task</b></span>
    </Link>
  );
}

export function Footer() {
  const { t } = useT();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo light />
          <p>{t('footer.about')}</p>
        </div>
        <div>
          <h4>{t('footer.product')}</h4>
          <Link to="/cargo">{t('nav2.cargo')}</Link>
          <Link to="/transport">{t('nav2.transport')}</Link>
          <Link to="/projects">{t('nav.projects')}</Link>
          <Link to="/tasks">{t('nav.tasks')}</Link>
          <Link to="/board">{t('nav.board')}</Link>
        </div>
        <div>
          <h4>{t('footer.help')}</h4>
          <Link to="/faq">{t('footer.faq')}</Link>
          <Link to="/faq#contacts">{t('footer.contacts')}</Link>
          <Link to="/terms">{t('footer.terms')}</Link>
          <Link to="/privacy">{t('footer.privacy')}</Link>
          <span><Phone size={13} /> +998 71 200-00-00</span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 LogiTask. {t('footer.rights')}</span>
        <span>support@logitask.uz</span>
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { t } = useT();
  const [menu, setMenu] = useState(false);
  const [more, setMore] = useState(false);
  const ref = useRef(null);
  const moreRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setMenu(false);
      if (moreRef.current && !moreRef.current.contains(e.target)) setMore(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="app">
      {/* Della uslubidagi yuqori yordamchi panel */}
      <div className="utilbar">
        <div className="container utilbar-inner">
          <span className="util-text"><Phone size={13} /> {t('top.support')}</span>
          <div className="util-right">
            <LangSwitch />
            <button className="util-btn" onClick={toggle} aria-label={t('top.theme')}>
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span>{t('top.theme')}</span>
            </button>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="container header-inner">
          <Logo />
          <nav className="mainnav">
            {NAV.map(({ to, key, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end}><Icon size={17} />{t(label || `nav.${key}`)}</NavLink>
            ))}
          </nav>
          <div className="header-right">
            <button className="btn accent add-btn" onClick={() => navigate('/tasks?new=1')}>
              <Plus size={18} /><span>{t('top.addTask')}</span>
            </button>
            <Link to="/faq" className="hdr-btn" aria-label={t('footer.faq')} title={t('footer.faq')}><HelpCircle size={20} /></Link>
            <Notifications />
            <div className="dropdown" ref={ref}>
              <button className="user-btn" onClick={() => setMenu(!menu)} aria-label={t('nav.profile')}>
                <Avatar user={user} size={32} />
                <span className="user-meta">
                  <b>{user?.name}</b>
                  <small>{user?.company || roleLabel(user?.role)}</small>
                </span>
              </button>
              {menu && (
                <div className="dropdown-menu">
                  <div className="dropdown-head">
                    <b>{user?.name}</b>
                    <small>{user?.email}</small>
                  </div>
                  <button onClick={() => { setMenu(false); navigate('/profile'); }}><User size={16} /> {t('nav.profile')}</button>
                  <button onClick={logout} className="danger"><LogOut size={16} /> {t('nav.logout')}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container main">
        {children || <Outlet />}
      </main>

      <Footer />

      {/* Mobil pastki navigatsiya: 4 ta asosiy + "Boshqa" */}
      <nav className="bottomnav">
        {NAV.slice(0, 4).map(({ to, key, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}><Icon size={20} /><span>{t(label || `nav.${key}`)}</span></NavLink>
        ))}
        <div className="dropdown more-wrap" ref={moreRef}>
          <button className={`more-btn ${more ? 'active' : ''}`} onClick={() => setMore(!more)}><MoreHorizontal size={20} /><span>{t('nav2.more')}</span></button>
          {more && (
            <div className="dropdown-menu more-menu">
              {NAV.slice(4).map(({ to, key, label, icon: Icon }) => (
                <button key={to} onClick={() => { setMore(false); navigate(to); }}><Icon size={16} /> {t(label || `nav.${key}`)}</button>
              ))}
              <button onClick={() => { setMore(false); navigate('/faq'); }}><HelpCircle size={16} /> {t('footer.faq')}</button>
              <button onClick={() => { setMore(false); navigate('/profile'); }}><User size={16} /> {t('nav.profile')}</button>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
