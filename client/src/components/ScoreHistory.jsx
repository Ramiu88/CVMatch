import { useI18n } from '../i18n';
import { scoreTone } from './scoreTone';

/** Bar chart of past scores (oldest → newest); click a bar to show that analysis. */
export default function ScoreHistory({ history, selectedId, onSelect }) {
  const { t, fmtDate } = useI18n();
  if (!history.length) return <p className="muted">{t('an.noHistory')}</p>;
  return (
    <div className="history">
      <div className="history-bars" role="list">
        {history.map((a) => (
          <button
            key={a._id}
            role="listitem"
            className={`history-bar tone-${scoreTone(a.scoreATS)} ${a._id === selectedId ? 'selected' : ''}`}
            style={{ '--h': `${a.scoreATS}%` }}
            onClick={() => onSelect(a)}
            title={`${fmtDate(a.date)} · ${a.scoreATS}/100 · ${a.posteIntitule || t('an.general')}`}
          >
            <span className="history-val">{a.scoreATS}</span>
          </button>
        ))}
      </div>
      <ul className="history-list">
        {[...history].reverse().slice(0, 6).map((a) => (
          <li key={a._id} className={a._id === selectedId ? 'selected' : ''}>
            <button className="linklike" onClick={() => onSelect(a)}>
              {fmtDate(a.date)} — {a.posteIntitule ? t('an.vsPoste', { poste: a.posteIntitule }) : t('an.general')}
            </button>
            <span className={`badge tone-${scoreTone(a.scoreATS)}`}>{a.scoreATS}/100</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
