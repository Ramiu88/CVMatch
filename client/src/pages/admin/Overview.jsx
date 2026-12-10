import { useEffect, useState } from 'react';
import { admin } from '../../api';
import { useI18n } from '../../i18n';
import ConfirmButton from '../../components/ConfirmButton';

export default function Overview() {
  const { t } = useI18n();
  const [stats, setStats] = useState(null);
  useEffect(() => { admin.stats().then(setStats); }, []);
  if (!stats) return <p className="muted">{t('common.loading')}</p>;
  return (
    <div className="stack-lg">
      <div className="stats">
        {Object.entries(stats).map(([k, v]) => (
          <div key={k} className="card stat">
            <strong>{v}</strong>
            <span className="muted">{t(`admin.stat.${k}`)}</span>
          </div>
        ))}
      </div>
      <div>
        <ConfirmButton onConfirm={() => { admin.resetDemoData(); window.location.assign('/login'); }}>{t('admin.resetDemo')}</ConfirmButton>
      </div>
    </div>
  );
}
