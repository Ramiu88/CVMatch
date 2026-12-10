import { useI18n } from '../i18n';
import LangSwitch from '../components/LangSwitch';
import Logo from '../components/Logo';

export default function AuthShell({ children }) {
  const { t } = useI18n();
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Logo />
        <h1>{t('app.tagline')}</h1>
        <ol className="auth-points">
          <li>{t('auth.pitch1')}</li>
          <li>{t('auth.pitch2')}</li>
          <li>{t('auth.pitch3')}</li>
        </ol>
      </aside>
      <section className="auth-main">
        <div className="auth-lang"><LangSwitch /></div>
        <div className="auth-card">{children}</div>
      </section>
    </div>
  );
}
