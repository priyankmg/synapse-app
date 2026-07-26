interface Props {
  score: number;
  showBar?: boolean;
}

export function ConfidenceBadge({ score, showBar = false }: Props) {
  const cls = score >= 70 ? 'conf-high' : score >= 40 ? 'conf-medium' : 'conf-low';
  const ringCls = score >= 70 ? 'conf-ring-high' : score >= 40 ? 'conf-ring-medium' : 'conf-ring-low';

  if (showBar) {
    return (
      <div className="confidence-bar-wrap">
        <div className="confidence-bar">
          <div className={`confidence-fill ${cls}`} style={{ width: `${score}%` }} />
        </div>
        <span style={{ fontFamily: 'IBM Plex Mono', fontSize: 12, color: 'var(--muted-d)' }}>{score}</span>
      </div>
    );
  }

  return (
    <div className={`conf-ring ${ringCls}`}>{score}</div>
  );
}
