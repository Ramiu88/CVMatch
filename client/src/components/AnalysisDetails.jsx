import { useI18n } from '../i18n';

export function CriteriaList({ criteres }) {
  const { t } = useI18n();
  const fmt = (d) =>
    Object.fromEntries(Object.entries(d || {}).map(([k, v]) => [k, typeof v === 'boolean' ? (v ? '✓' : '✗') : v]));
  return (
    <ul className="criteria">
      {criteres.map((c) => (
        <li key={c.key}>
          <div className="criteria-head">
            <span>{t(`crit.${c.key}`)}</span>
            <strong>{c.score}/{c.max}</strong>
          </div>
          <div className="bar"><div className="bar-fill" style={{ width: `${(c.score / c.max) * 100}%` }} /></div>
          <small className="muted">{t(`critd.${c.key}`, fmt(c.detail))}</small>
        </li>
      ))}
    </ul>
  );
}

export function RecommendationList({ recommandations }) {
  const { t } = useI18n();
  if (!recommandations.length) return <p className="muted">{t('an.noReco')}</p>;
  return (
    <ul className="recos">
      {recommandations.map((r, i) => (
        <li key={i} className={`reco impact-${r.impact}`}>
          <span className="pill">{t(`impact.${r.impact}`)}</span>
          <span>{r.code === 'missingSection' ? t(`reco.missingSection.${r.params.section}`) : t(`reco.${r.code}`, r.params)}</span>
        </li>
      ))}
    </ul>
  );
}
