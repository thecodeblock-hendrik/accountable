import { overallPercentage, stepPercentages } from "@/lib/funnel"
import { formatShort } from "@/lib/money"
import { STAGE_COLOR, STAGE_LABEL, type Stage } from "@/theme/stages"

type Step = { stage: Stage; count: number; value_cents: number }

const W = 430
const LEFT = 118
const ROW = 50
const GAP = 3
const MIN = 56
const LIGHT_TEXT: Stage[] = ["qualified", "lost"]

/** Five segments that taper with the value reaching each stage, and the share that goes on at each join (D4). */
export function Funnel({ steps }: { steps: Step[] }) {
  const max = steps[0]?.value_cents || 1
  const usable = W - LEFT
  const widths = steps.map((s) => Math.max(MIN, (s.value_cents / max) * usable))
  const percents = stepPercentages(steps)

  return (
    <div>
      <p className="mb-2 text-xs text-muted">
        <b className="font-mono text-midnight">{overallPercentage(steps)}%</b> of New value reaches Won
      </p>
      <svg role="img" aria-label="Sales funnel" viewBox={`0 0 ${W} ${steps.length * ROW}`} className="w-full">
        {steps.map((s, i) => {
          const top = widths[i]
          const bottom = widths[i + 1] ?? top * 0.85
          const cx = LEFT + usable / 2
          const y = i * ROW
          const h = ROW - GAP
          const path = `M${cx - top / 2},${y} L${cx + top / 2},${y} L${cx + bottom / 2},${y + h} L${cx - bottom / 2},${y + h} Z`
          return (
            <g key={s.stage}>
              <text x={0} y={y + 20} className="fill-midnight text-[13px] font-semibold">{STAGE_LABEL[s.stage]}</text>
              <text x={0} y={y + 36} className="fill-muted text-[11px]">{s.count} {s.count === 1 ? "deal" : "deals"}</text>
              <path d={path} fill={STAGE_COLOR[s.stage]} stroke={STAGE_COLOR[s.stage]} strokeWidth={4} strokeLinejoin="round" />
              <text
                x={cx}
                y={y + h / 2 + 5}
                textAnchor="middle"
                className={`font-mono text-[13px] font-semibold ${LIGHT_TEXT.includes(s.stage) ? "fill-white" : "fill-midnight"}`}
              >
                {formatShort(s.value_cents)}
              </text>
              {percents[i] !== null && (
                <g transform={`translate(${cx},${y - GAP / 2})`}>
                  <rect x={-20} y={-9} width={40} height={18} rx={9} fill="white" style={{ filter: "drop-shadow(0 1px 2px rgba(7,59,76,0.2))" }} />
                  <text textAnchor="middle" y={4} className="fill-midnight font-mono text-[10px] font-semibold">{percents[i]}%</text>
                </g>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
