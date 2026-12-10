import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postes as posteApi } from '../api';
import { useI18n } from '../i18n';

const blank = () => ({ texte: '', source: '' });

export default function PosteNew() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [intitule, setIntitule] = useState('');
  const [offres, setOffres] = useState([blank(), blank(), blank()]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const filled = offres.filter((o) => o.texte.trim()).length;

  const set = (i, patch) => setOffres(offres.map((o, j) => (j === i ? { ...o, ...patch } : o)));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const p = await posteApi.create({ intitule, offres });
      navigate(`/postes/${p._id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="stack-lg narrow" onSubmit={submit}>
      <div>
        <Link to="/postes" className="back">← {t('poste.title')}</Link>
        <h1>{t('poste.new')}</h1>
        <p className="muted">{t('poste.intro')}</p>
      </div>

      <label className="field">
        <span>{t('poste.intitule')}</span>
        <input required value={intitule} placeholder={t('poste.intitulePh')} onChange={(e) => setIntitule(e.target.value)} />
      </label>

      <div className="stack">
        {offres.map((o, i) => (
          <div key={i} className="card offer-input">
            <div className="card-head">
              <strong>{t('poste.offer', { n: i + 1 })}</strong>
              {offres.length > 1 && (
                <button type="button" className="icon-btn danger" onClick={() => setOffres(offres.filter((_, j) => j !== i))} aria-label={t('poste.deleteOffer')}>✕</button>
              )}
            </div>
            <textarea rows={6} value={o.texte} placeholder={t('poste.offerPh')} onChange={(e) => set(i, { texte: e.target.value })} />
            <input className="small-input" value={o.source} placeholder={t('poste.sourcePh')} onChange={(e) => set(i, { source: e.target.value })} aria-label={t('poste.source')} />
          </div>
        ))}
        <button type="button" className="btn btn-ghost" onClick={() => setOffres([...offres, blank()])}>+ {t('poste.addOffer')}</button>
      </div>

      <div className="callout">
        <p>{t('poste.tipMany')}</p>
        <p className="muted small">{t('poste.noScraping')}</p>
      </div>

      {error && <p className="error">{error}</p>}
      <div className="row">
        <button className="btn btn-primary" disabled={busy || !filled}>
          {busy ? t('common.loading') : `${t('poste.analyse')} (${filled})`}
        </button>
      </div>
    </form>
  );
}
