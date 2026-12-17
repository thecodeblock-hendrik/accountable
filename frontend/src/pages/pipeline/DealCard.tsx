import { Link } from "react-router"

import type { Card } from "@/api/types"
import { Avatar } from "@/components/Avatar"
import { LateTag } from "@/components/Tags"
import { cn } from "@/lib/cn"
import { closeLabel, formatDay } from "@/lib/dates"
import { formatShort } from "@/lib/money"
import { STAGE_COLOR } from "@/theme/stages"

/** What a card shows (L2). Dragging is added around it by the column. */
export function DealCardBody({ card, today }: { card: Card; today: string }) {
  const close = closeLabel(card.close_date, card.stage, today)
  const overdue = card.follow_up_date !== null && card.follow_up_date < today

  return (
    <>
      <div className="flex items-start justify-between gap-1.5">
        <Link to={`/deals/${card.id}`} draggable={false} className="text-sm font-semibold">{card.name}</Link>
        {card.is_late && <LateTag />}
      </div>
      <p className="mb-2.5 mt-0.5 text-xs text-muted">{card.organization_name}</p>
      {card.follow_up_date && (
        <span
          className={cn(
            "mb-2 inline-flex items-center rounded-full bg-white px-2 py-0.5 text-[11px]",
            overdue && "bg-tint-rasp font-semibold text-ink-rasp",
          )}
        >
          {overdue ? "Overdue" : "Follow-up"} {formatDay(card.follow_up_date)}
        </span>
      )}
      <div className="mb-2 flex items-center gap-2">
        <b className="font-mono text-sm">{formatShort(card.value_cents)}</b>
        <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-white">
          <i className="block h-full rounded-full" style={{ width: `${card.probability}%`, background: STAGE_COLOR[card.stage] }} />
        </div>
        <span className="font-mono text-xs text-muted">{card.probability}%</span>
      </div>
      <div className="flex items-center gap-1.5 text-xs">
        <Avatar name={card.contact_name} size={20} />
        <span className="text-muted">{card.contact_name.split(" ")[0]}</span>
        <span className={cn("ml-auto whitespace-nowrap text-muted", close.late && "font-semibold text-ink-rasp")}>{close.text}</span>
      </div>
    </>
  )
}

export function cardClass(card: Card) {
  const finished = card.stage === "won" || card.stage === "lost"
  return cn(
    "mb-2 rounded-[10px] p-2.5 hover:shadow-panel",
    finished ? "bg-[#F7FAFA]" : "bg-page",
    card.stage === "lost" && "[&_a]:text-muted",
  )
}
