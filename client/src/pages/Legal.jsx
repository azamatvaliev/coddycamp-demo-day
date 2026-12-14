import { FileText, ShieldCheck } from 'lucide-react';
import { useT } from '../i18n/LangContext';

export default function Legal({ kind }) {
  const { t } = useT();
  const isTerms = kind === 'terms';
  const sections = t(isTerms ? 'legal.terms' : 'legal.privacy');
  return (
    <div className="page narrow">
      <div className="card legal">
        <span className="state-icon">{isTerms ? <FileText size={30} /> : <ShieldCheck size={30} />}</span>
        <h1>{t(isTerms ? 'legal.termsTitle' : 'legal.privacyTitle')}</h1>
        <p className="muted xs">{t('legal.updated')}</p>
        {sections.map(([h, p], i) => (
          <section key={h}>
            <h2>{i + 1}. {h}</h2>
            <p>{p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
