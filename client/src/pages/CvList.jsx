import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cvs as cvApi } from '../api';
import { useI18n } from '../i18n';
import { scoreTone } from '../components/scoreTone';
import ConfirmButton from '../components/ConfirmButton';

export default function CvList() {
  const { t, fmtDate } = useI18n();
  const navigate = useNavigate();
  const [cvs, setCvs] = useState(null);
  const reload = () => cvApi.list().then(setCvs);
  useEffect(() => { reload(); }, []);

  const newCv = async () => {
    const cv = await cvApi.create({ titre: t('dash.newCv') });
    navigate(`/cvs/${cv._id}`);
  };

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>{t('nav.cvs')}</h1>
        <button className="btn btn-primary" onClick={newCv}>+ {t('dash.newCv')}</button>
      </div>
      {!cvs ? <p className="muted">{t('common.loading')}</p> : cvs.length === 0 ? <p className="muted">{t('dash.noCv')}</p> : (
        <div className="cards-grid">
          {cvs.map((cv) => (
            <article key={cv._id} className="card cv-card">
              <div className="card-head">
                <h3><Link to={`/cvs/${cv._id}`}>{cv.titre}</Link></h3>
                <span className={`badge tone-${scoreTone(cv.dernierScore)}`}>
                  {cv.dernierScore != null ? `${cv.dernierScore}/100` : t('dash.notAnalysed')}
                </span>
              </div>
              <p className="muted small">{cv.sections?.personal?.title || '—'}</p>
              <p className="muted small">{cv.langue} · {t('cv.modified', { date: fmtDate(cv.dateModification) })}</p>
              <div className="row wrap">
                <Link className="btn btn-sm" to={`/cvs/${cv._id}`}>{t('common.edit')}</Link>
                <Link className="btn btn-sm" to={`/cvs/${cv._id}/analyse`}>{t('cv.analyse')}</Link>
                <Link className="btn btn-sm" to={`/cvs/${cv._id}/ats`}>{t('cv.atsView')}</Link>
                <button className="btn btn-sm btn-ghost" onClick={async () => { await cvApi.duplicate(cv._id); reload(); }}>{t('cv.duplicate')}</button>
                <ConfirmButton onConfirm={async () => { await cvApi.remove(cv._id); reload(); }}>{t('common.delete')}</ConfirmButton>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
