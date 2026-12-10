import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { postes as posteApi } from '../api';
import { useI18n } from '../i18n';
import ConfirmButton from '../components/ConfirmButton';

export default function Postes() {
  const { t, fmtDate } = useI18n();
  const [postes, setPostes] = useState(null);
  const reload = () => posteApi.list().then(setPostes);
  useEffect(() => { reload(); }, []);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1>{t('poste.title')}</h1>
          <p className="muted">{t('poste.intro')}</p>
        </div>
        <Link className="btn btn-primary" to="/postes/new">+ {t('poste.new')}</Link>
      </div>
      {!postes ? <p className="muted">{t('common.loading')}</p> : postes.length === 0 ? (
        <section className="card empty">
          <p className="muted">{t('dash.noPoste')}</p>
          <Link className="btn btn-primary" to="/postes/new">+ {t('poste.new')}</Link>
        </section>
      ) : (
        <div className="cards-grid">
          {postes.map((p) => (
            <article key={p._id} className="card">
              <div className="card-head">
                <h3><Link to={`/postes/${p._id}`}>{p.intitule}</Link></h3>
                <span className="badge">{t('dash.offers', { n: p.offres.length })}</span>
              </div>
              <p className="muted small">{t('poste.created', { date: fmtDate(p.dateCreation) })}</p>
              <p className="small"><strong>{t('dash.topSkills')} :</strong></p>
              <ul className="mini-bars">
                {p.exigences.slice(0, 4).map((e) => (
                  <li key={e.competenceId}>
                    <span>{e.libelle}</span>
                    <span className="bar"><span className="bar-fill" style={{ width: `${e.poids * 100}%` }} /></span>
                    <small>{e.frequence}/{p.offres.length}</small>
                  </li>
                ))}
              </ul>
              <div className="row">
                <Link className="btn btn-sm" to={`/postes/${p._id}`}>{t('common.open')}</Link>
                <ConfirmButton onConfirm={async () => { await posteApi.remove(p._id); reload(); }}>{t('common.delete')}</ConfirmButton>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
