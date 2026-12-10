import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cvs as cvApi } from '../api';
import { useI18n } from '../i18n';
import CvPreview from '../components/CvPreview';
import { cvToText } from '../engine';

export default function AtsView() {
  const { id } = useParams();
  const { t } = useI18n();
  const [cv, setCv] = useState(null);
  const [detected, setDetected] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    cvApi.get(id).then(setCv);
    cvApi.detected(id).then(setDetected);
  }, [id]);

  const text = useMemo(() => (cv ? cv.texteExtrait || cvToText(cv) : ''), [cv]);
  if (!cv) return <p className="muted">{t('common.loading')}</p>;
  const words = text.split(/\s+/).filter(Boolean).length;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <Link to={`/cvs/${id}`} className="back">← {cv.titre}</Link>
          <h1>{t('ats.title')}</h1>
          <p className="muted">{t('ats.intro')}</p>
        </div>
      </div>

      <div className="ats-split">
        <section>
          <h3 className="pane-title">{t('ats.original')}</h3>
          <div className="pane pane-paper"><CvPreview cv={cv} /></div>
        </section>
        <section>
          <div className="pane-title row between">
            <h3>{t('ats.extracted')} <small className="muted">· {t('ats.words', { n: words })}</small></h3>
            <button
              className="btn btn-sm btn-ghost"
              onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
            >
              {copied ? t('ats.copied') : t('ats.copy')}
            </button>
          </div>
          <pre className="pane ats-text">{text}</pre>
        </section>
      </div>

      <section className="card">
        <h3>{t('ats.detected')} ({detected.length})</h3>
        <div className="chips">
          {detected.map((d) => (
            <span key={d.libelle} className="chip" title={t('poste.matchedAs', { v: d.matched })}>{d.libelle}</span>
          ))}
        </div>
        <p className="muted small">{t('ats.tip')}</p>
      </section>
    </div>
  );
}
