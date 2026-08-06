export default function ConfidenceBadge({ level }) {
  const map = {
    high:   'confidence-high',
    medium: 'confidence-medium',
    low:    'confidence-low',
  }
  const labels = { high: '✓ High', medium: '~ Medium', low: '? Low' }
  const cls = map[level?.toLowerCase()] ?? 'confidence-medium'

  return <span className={cls}>{labels[level?.toLowerCase()] ?? level}</span>
}
