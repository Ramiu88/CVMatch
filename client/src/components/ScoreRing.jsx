import { scoreTone } from './scoreTone';

export default function ScoreRing({ value, size = 120, label, suffix = '' }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value ?? 0));
  return (
    <div className={`score-ring tone-${scoreTone(value)}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true">
        <circle cx="60" cy="60" r={r} className="ring-bg" />
        <circle cx="60" cy="60" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 60 60)" />
      </svg>
      <div className="score-ring-text">
        <strong>{value ?? '–'}{value != null && suffix}</strong>
        {label && <span>{label}</span>}
      </div>
    </div>
  );
}
