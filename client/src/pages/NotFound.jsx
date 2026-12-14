import { Link } from 'react-router-dom';
import { MapPinOff } from 'lucide-react';
import { EmptyState } from '../components/ui';
import { useT } from '../i18n/LangContext';

export default function NotFound() {
  const { t } = useT();
  return (
    <div className="page">
      <EmptyState icon={MapPinOff} title={t('notFound.title')} text={t('notFound.text')}
        action={<Link className="btn primary" to="/">{t('notFound.home')}</Link>} />
    </div>
  );
}
