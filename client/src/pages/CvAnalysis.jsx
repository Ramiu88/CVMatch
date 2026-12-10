import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cvs as cvApi } from '../api';
import { useI18n } from '../i18n';
import ScoreRing from '../components/ScoreRing';
import { CriteriaList, RecommendationList } from '../components/AnalysisDetails';
import ScoreHistory from '../components/ScoreHistory';

export default function CvAnalysis() {
  const { id } = useParams();
  const { t } = useI18n();
  const [cv, setCv] = useState(null);
  const [history, setHistory] = useState([]);
  const [current, setCurrent] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    cvApi.get(id).then(setCv);
    cvApi.history(id).then((h) => {
      setHistory(h);
      setCurrent(h[h.length - 1] || null);
    });
  }, [id]);

  const run = async () => {
    setBusy(true);
    const a = await cvApi.analyse(id);
    const h = await cvApi.history(id);
    setHistory(h);
    setCurrent(h.find((x) => x._id === a._id));
    setBusy(false);
  };

  if (!cv) return <p className="muted">{t('common.loading')}</p>;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <Link to={`/cvs/${id}`} className="back">← {cv.titre}</Link>
          <h1>{t('an.title')}</h1>
        </div>
        <button className="btn btn-primary" onClick={run} disabled={busy}>{busy ? t('common.loading') : t('an.run')}</button>
      </div>

      {current ? (
        <div className="analysis-grid">
          <section className="card center-col">
            <ScoreRing value={current.scoreATS} size={150} label={t('an.score')} />
            <p className="muted small">
              {current.posteIntitule ? t('an.vsPoste', { poste: current.posteIntitule }) : t('an.general')}
            </p>
            {!current.posteId && (
              <p className="small center">
                {t('an.compareHint')} <Link to="/postes">{t('an.goPostes')}</Link>
              </p>
            )}
          </section>
          <section className="card">
            <h3>{t('an.criteria')}</h3>
            <CriteriaList criteres={current.criteres} />
          </section>
          <section className="card span-2">
            <h3>{t('an.recommendations')}</h3>
            <RecommendationList recommandations={current.recommandations} />
          </section>
        </div>
      ) : (
        <section className="card empty">
          <p className="muted">{t('an.noHistory')}</p>
          <button className="btn btn-primary" onClick={run} disabled={busy}>{t('an.run')}</button>
        </section>
      )}

      <section className="card">
        <h3>{t('an.history')}</h3>
        <ScoreHistory history={history} selectedId={current?._id} onSelect={setCurrent} />
      </section>
    </div>
  );
}
