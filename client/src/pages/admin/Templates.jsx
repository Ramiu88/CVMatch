import { useEffect, useState } from 'react';
import { admin, modeles } from '../../api';
import { useI18n } from '../../i18n';
import CvPreview from '../../components/CvPreview';
import { sampleCv } from '../../data/sampleCv';

export default function Templates() {
  const { t } = useI18n();
  const [list, setList] = useState([]);
  const reload = () => modeles.list({ all: true }).then(setList);
  useEffect(() => { reload(); }, []);
  return (
    <div className="cards-grid">
      {list.map((m) => (
        <article key={m._id} className="card">
          <div className="card-head">
            <h3>{m.nom}</h3>
            <label className="switch">
              <input type="checkbox" checked={m.actif} onChange={async () => { await admin.toggleModele(m._id); reload(); }} />
              <span>{m.actif ? t('admin.active') : t('admin.inactive')}</span>
            </label>
          </div>
          <div className="template-thumb"><CvPreview cv={{ ...sampleCv, modeleId: m._id }} /></div>
        </article>
      ))}
    </div>
  );
}
