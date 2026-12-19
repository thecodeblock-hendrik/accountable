import { Link } from "react-router"

import type { AttentionDeal, Dashboard } from "@/api/types"
import { Avatar } from "@/components/Avatar"
import { Money } from "@/components/Money"
import { LateTag } from "@/components/Tags"
import { Panel } from "@/components/ui/Panel"

export function NeedsAttention({ data }: { data: Dashboard["needs_attention"] }) {
  const none = data.late.length === 0 && data.closing_soon.length === 0
  return (
    <Panel>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold">Needs attention</h2>
        <Link to="/pipeline" className="text-xs font-semibold text-[#036046]">View pipeline</Link>
      </div>
      <p className="mb-3 text-xs text-muted">Open deals past their close date</p>
      {none && <p className="py-4 text-center font-serif text-lg text-muted">No late deals, and none closing soon.</p>}
      {data.late.length > 0 && <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Past their close date</h3>}
      {data.late.map((d) => <Row key={d.id} deal={d} note={`${d.days} ${d.days === 1 ? "day" : "days"} late`} late />)}
      {data.closing_soon.length > 0 && <h3 className="mb-1 mt-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted">Closing in the next 30 days</h3>}
      {data.closing_soon.map((d) => <Row key={d.id} deal={d} note={d.days === 0 ? "today" : `in ${d.days} ${d.days === 1 ? "day" : "days"}`} />)}
    </Panel>
  )
}

function Row({ deal, note, late }: { deal: AttentionDeal; note: string; late?: boolean }) {
  return (
    <div className="flex items-center gap-3 py-[9px]">
      <Avatar name={deal.contact_name} size={30} />
      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-semibold"><Link to={`/deals/${deal.id}`}>{deal.name}</Link></h4>
        <p className={late ? "text-xs font-medium text-ink-rasp" : "text-xs text-muted"}>{note}</p>
      </div>
      <b className="text-xs"><Money cents={deal.value_cents} /></b>
      {late && <LateTag />}
    </div>
  )
}
