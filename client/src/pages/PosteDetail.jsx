import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cvs as cvApi, postes as posteApi } from '../api';
import { useI18n } from '../i18n';
import ScoreRing from '../components/ScoreRing';
import ConfirmButton from '../components/ConfirmButton';
import { CriteriaList, RecommendationList } from '../components/AnalysisDetails';

function Requirements({ poste, result }) {
  const { t } = useI18n();
  const [all, setAll] = useState(false);
  const total = poste.offres.length;
  const present = new Set(result?.presentes.map((p) => p.competenceId));
  const list = all ? poste.exigences : poste.exigences.slice(0, 15);
  if (!poste.exigences.length) return <p className="muted">{t('poste.noSkills')}</p>;
  return (
    <>
      <ul className="req-list">
        {list.map((e) => {
          const state = !result ? '' : present.has(e.competenceId) ? 'is-present' : 'is-missing';
          return (
            <li key={e.competenceId} className={state}>
              <span className="req-name">
                {result && <span className="req-mark">{present.has(e.competenceId) ? '✓' : '✗'}</span>}
                {e.libelle}
                <small className="muted"> · {e.categorie}</small>
              </span>
              <span className="bar"><span className="bar-fill" style={{ width: `${e.poids * 100}%` }} /></span>
              <span className="req-freq">{t('poste.inOffers', { freq: e.frequence, total })}</span>
            </li>
          );
        })}
      </ul>
      {poste.exigences.length > 15 && (
        <button className="linklike" onClick={() => setAll(!all)}>{all ? t('poste.showLess') : `${t('poste.showMore')} (${poste.exigences.length})`}</button>
      )}
    </>
  );
}

function AddOffer({ onAdd }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [texte, setTexte] = useState('');
  const [source, setSource] = useState('');
  if (!open) return <button className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>+ {t('poste.addOffer')}</button>;
  return (
    <form
      className="stack offer-input"
      onSubmit={async (e) => {
        e.preventDefault();
        await onAdd({ texte, source });
        setTexte('');
        setSource('');
        setOpen(false);
      }}
    >
      <textarea rows={5} required value={texte} placeholder={t('poste.offerPh')} onChange={(e) => setTexte(e.target.value)} />
      <input className="small-input" value={source} placeholder={t('poste.sourcePh')} onChange={(e) => setSource(e.target.value)} />
      <div className="row">
        <button className="btn btn-primary btn-sm">{t('common.add')}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>{t('common.cancel')}</button>
      </div>
    </form>
  );
}

export default function PosteDetail() {
  const { id } = useParams();
  const { t, fmtDate } = useI18n();
  const [poste, setPoste] = useState(null);
  const [cvs, setCvs] = useState([]);
  const [cvId, setCvId] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [openOffer, setOpenOffer] = useState(null);

  useEffect(() => {
    posteApi.get(id).then(setPoste);
    cvApi.list().then((l) => {
      setCvs(l);
      if (l[0]) setCvId(l[0]._id);
    });
  }, [id]);

  const compare = async () => {
    setBusy(true);
    setResult(await posteApi.compare(id, cvId));
    setBusy(false);
  };
  const updatePoste = (p) => {
    setPoste(p);
    setResult(null);
  };

  if (!poste) return <p className="muted">{t('common.loading')}</p>;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <Link to="/postes" className="back">← {t('poste.title')}</Link>
          <h1>{poste.intitule}</h1>
          <p className="muted">{t('dash.offers', { n: poste.offres.length })} · {t('poste.created', { date: fmtDate(poste.dateCreation) })}</p>
        </div>
      </div>

      <section className="card compare-bar">
        <h3>{t('poste.compare')}</h3>
        {cvs.length === 0 ? (
          <p className="muted">{t('poste.needCv')} <Link to="/cvs">{t('nav.cvs')}</Link></p>
        ) : (
          <div className="row wrap">
            <select value={cvId} onChange={(e) => { setCvId(e.target.value); setResult(null); }} aria-label={t('poste.chooseCv')}>
              {cvs.map((c) => <option key={c._id} value={c._id}>{c.titre}</option>)}
            </select>
            <button className="btn btn-primary" onClick={compare} disabled={busy || !cvId || !poste.exigences.length}>
              {busy ? t('common.loading') : t('poste.runCompare')}
            </button>
          </div>
        )}
      </section>

      {result && (
        <div className="analysis-grid">
          <section className="card center-col">
            <div className="row rings">
              <ScoreRing value={result.couverture} suffix="%" label={t('poste.coverage')} />
              <ScoreRing value={result.scoreATS} label={t('an.score')} />
            </div>
            <div className="row wrap">
              <Link className="btn btn-sm" to={`/cvs/${cvId}`}>{t('common.edit')} CV</Link>
              <Link className="btn btn-sm" to={`/cvs/${cvId}/ats`}>{t('cv.atsView')}</Link>
            </div>
          </section>
          <section className="card">
            <h3>{t('an.recommendations')}</h3>
            <RecommendationList recommandations={result.recommandations} />
          </section>
          <section className="card">
            <h3 className="tone-good-text">{t('poste.present')} ({result.presentes.length})</h3>
            <div className="chips">
              {result.presentes.map((p) => (
                <span key={p.competenceId} className="chip chip-good" title={t('poste.matchedAs', { v: p.matched })}>
                  {p.libelle} <small>{p.frequence}/{result.nbOffres}</small>
                </span>
              ))}
            </div>
            <h3 className="tone-bad-text">{t('poste.missing')} ({result.manquantes.length})</h3>
            <div className="chips">
              {result.manquantes.map((p) => (
                <span key={p.competenceId} className="chip chip-bad">
                  {p.libelle} <small>{p.frequence}/{result.nbOffres}</small>
                </span>
              ))}
            </div>
          </section>
          <section className="card">
            <h3>{t('an.criteria')}</h3>
            <CriteriaList criteres={result.criteres} />
          </section>
        </div>
      )}

      <div className="grid-2 wide-left">
        <section className="card">
          <h3>{t('poste.requirements')}</h3>
          <p className="muted small">{t('poste.requirementsIntro', { n: poste.offres.length })}</p>
          <Requirements poste={poste} result={result} />
        </section>

        <section className="card">
          <h3>{t('poste.offers', { n: poste.offres.length })}</h3>
          <ul className="offer-list">
            {poste.offres.map((o, i) => (
              <li key={o._id}>
                <div className="row between">
                  <button className="linklike" onClick={() => setOpenOffer(openOffer === o._id ? null : o._id)}>
                    {t('poste.offer', { n: i + 1 })}{o.source && ` · ${o.source}`}
                  </button>
                  {poste.offres.length > 1 && (
                    <ConfirmButton onConfirm={async () => updatePoste(await posteApi.removeOffre(id, o._id))}>✕</ConfirmButton>
                  )}
                </div>
                <p className={`offer-text ${openOffer === o._id ? 'open' : ''}`}>{o.texte}</p>
              </li>
            ))}
          </ul>
          <AddOffer onAdd={async (o) => updatePoste(await posteApi.addOffre(id, o))} />
        </section>
      </div>
    </div>
  );
}
