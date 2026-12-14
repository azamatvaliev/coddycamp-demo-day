import { Link, NavLink } from 'react-router-dom';
import { HelpCircle, Package, Truck } from 'lucide-react';
import { LangSwitch } from './ui';
import { Footer, Logo } from './Layout';
import { useT } from '../i18n/LangContext';

// Kirmagan foydalanuvchilar uchun ochiq sahifalar karkasi (Savol-javob, shartlar)
export default function PublicShell({ children }) {
  const { t } = useT();
  return (
    <div className="app">
      <header className="auth-header">
        <div className="container auth-header-inner">
          <Logo />
          <nav className="pubnav">
            <NavLink to="/cargo"><Package size={16} />{t('nav2.cargo')}</NavLink>
            <NavLink to="/transport"><Truck size={16} />{t('nav2.transport')}</NavLink>
            <NavLink to="/faq"><HelpCircle size={16} />{t('footer.faq')}</NavLink>
          </nav>
          <div className="auth-header-right">
            <LangSwitch className="dark" />
            <Link to="/login" className="btn ghost sm">{t('pub.login')}</Link>
            <Link to="/register" className="btn accent sm hide-xs">{t('pub.register')}</Link>
          </div>
        </div>
      </header>
      <main className="container main">{children}</main>
      <Footer />
    </div>
  );
}
