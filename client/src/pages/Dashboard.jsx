import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cvs as cvApi, postes as posteApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import { scoreTone } from '../components/scoreTone';

export default function Dashboard() {
  const { user } = useAuth();
  const { t, fmtDate } = useI18n();
  const navigate = useNavigate();
  const [cvs, setCvs] = useState(null);
  const [postes, setPostes] = useState(null);

  useEffect(() => {
    cvApi.list().then(setCvs);
    posteApi.list().then(setPostes);
  }, []);

  const newCv = async () => {
    const cv = await cvApi.create({ titre: t('dash.newCv') });
    navigate(`/cvs/${cv._id}`);
  };

  return (
    <div className="stack-lg">
      <section className="hero">
        <div>
          <h1>{t('dash.hello', { name: user.nom.split(' ')[0] })}</h1>
          <p className="muted">{t('dash.intro')}</p>
        </div>
        <ol className="steps">
          {[1, 2, 3].map((n) => (
            <li key={n}><span className="step-n">{n}</span>{t(`dash.steps.${n}`)}</li>
          ))}
        </ol>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <h2>{t('dash.recentCvs')}</h2>
            <button className="btn btn-primary btn-sm" onClick={newCv}>+ {t('dash.newCv')}</button>
          </div>
          {!cvs ? <p className="muted">{t('common.loading')}</p> : cvs.length === 0 ? <p className="muted">{t('dash.noCv')}</p> : (
            <ul className="list">
              {cvs.slice(0, 5).map((cv) => (
                <li key={cv._id}>
                  <Link to={`/cvs/${cv._id}`} className="list-row">
                    <div>
                      <strong>{cv.titre}</strong>
                      <small className="muted">{cv.langue} · {t('cv.modified', { date: fmtDate(cv.dateModification) })}</small>
                    </div>
                    <span className={`badge tone-${scoreTone(cv.dernierScore)}`}>
                      {cv.dernierScore != null ? `${cv.dernierScore}/100` : t('dash.notAnalysed')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>{t('dash.recentPostes')}</h2>
            <Link className="btn btn-primary btn-sm" to="/postes/new">+ {t('dash.newPoste')}</Link>
          </div>
          {!postes ? <p className="muted">{t('common.loading')}</p> : postes.length === 0 ? <p className="muted">{t('dash.noPoste')}</p> : (
            <ul className="list">
              {postes.slice(0, 5).map((p) => (
                <li key={p._id}>
                  <Link to={`/postes/${p._id}`} className="list-row">
                    <div>
                      <strong>{p.intitule}</strong>
                      <small className="muted">
                        {t('dash.offers', { n: p.offres.length })}
                        {p.exigences.length > 0 && ` · ${p.exigences.slice(0, 3).map((e) => e.libelle).join(', ')}`}
                      </small>
                    </div>
                    <span className="chev">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
