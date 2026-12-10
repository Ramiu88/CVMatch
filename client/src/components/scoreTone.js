export function scoreTone(score) {
  if (score == null) return 'muted';
  if (score >= 75) return 'good';
  if (score >= 50) return 'warn';
  return 'bad';
}
