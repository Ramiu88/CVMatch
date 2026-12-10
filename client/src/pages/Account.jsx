import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import LangSwitch from '../components/LangSwitch';
import ConfirmButton from '../components/ConfirmButton';

export default function Account() {
  const { user, deleteAccount } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  return (
    <div className="stack-lg narrow">
      <h1>{t('account.title')}</h1>
      <section className="card stack">
        <div className="kv"><span>{t('auth.name')}</span><strong>{user.nom}</strong></div>
        <div className="kv"><span>{t('auth.email')}</span><strong>{user.email}</strong></div>
        <div className="kv"><span>{t('account.role')}</span><span className="badge">{user.role}</span></div>
        <div className="kv"><span>{t('account.interfaceLang')}</span><LangSwitch /></div>
      </section>
      <section className="card danger-zone stack">
        <p className="small muted">{t('account.deleteHint')}</p>
        <div>
          <ConfirmButton className="btn btn-danger-ghost" onConfirm={async () => { await deleteAccount(); navigate('/login'); }}>
            {t('account.delete')}
          </ConfirmButton>
        </div>
      </section>
    </div>
  );
}
