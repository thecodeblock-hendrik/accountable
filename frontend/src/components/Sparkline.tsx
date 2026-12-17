/** A small trend line with no axes. */
export function Sparkline({ values, color = "#118AB2", label }: { values: number[]; color?: string; label: string }) {
  const w = 96
  const h = 28
  const max = Math.max(...values, 1)
  const step = w / Math.max(values.length - 1, 1)
  const points = values.map((v, i) => `${(i * step).toFixed(1)},${(h - 3 - (v / max) * (h - 6)).toFixed(1)}`).join(" ")
  return (
    <svg role="img" aria-label={label} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={points} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
