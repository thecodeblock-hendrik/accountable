import type { Pipeline } from "@/api/types"
import { Money } from "@/components/Money"
import { Panel } from "@/components/ui/Panel"
import { STAGE_COLOR, STAGE_LABEL, type Stage } from "@/theme/stages"

const OPEN: Stage[] = ["new", "qualified", "proposal", "negotiation"]

/** Open value, expected revenue and open deals, with a bar of open value by stage (L4). */
export function Summary({ totals }: { totals: Pipeline["totals"] }) {
  return (
    <Panel className="mb-3 grid grid-cols-[auto_auto_auto_1fr] items-center gap-9">
      <Figure label="Open value"><Money cents={totals.open_value_cents} /></Figure>
      <Figure label="Expected revenue"><Money cents={totals.expected_revenue_cents} /></Figure>
      <Figure label="Open deals"><span className="font-mono">{totals.open_count}</span></Figure>
      <div>
        <div className="flex h-3.5 gap-[3px]" aria-hidden>
          {OPEN.map((s) => (
            <i key={s} className="rounded-[5px]" style={{ flexGrow: totals.open_value_by_stage[s], background: STAGE_COLOR[s] }} />
          ))}
        </div>
        <div className="mt-2 flex gap-4 text-xs text-muted">
          {OPEN.map((s) => (
            <span key={s}>
              <b className="mr-1.5 inline-block size-2 rounded-full" style={{ background: STAGE_COLOR[s] }} />
              {STAGE_LABEL[s]} <em className="not-italic text-midnight"><Money cents={totals.open_value_by_stage[s]} short /></em>
            </span>
          ))}
        </div>
      </div>
    </Panel>
  )
}

function Figure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="block text-xs text-muted">{label}</span>
      <b className="text-xl">{children}</b>
    </div>
  )
}
