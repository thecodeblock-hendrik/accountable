import { Plus } from "lucide-react"
import { useState } from "react"

import type { Card, Column } from "@/api/types"
import { Money } from "@/components/Money"
import { Button } from "@/components/ui/Button"
import { STAGE_COLOR, STAGE_LABEL } from "@/theme/stages"

import { DraggableCard, DropSlot } from "./DraggableCard"

const PAGE = 50

type Props = {
  column: Column
  cards: Card[]
  today: string
  activeId: number | null
  /** Where the dragged card would land among the other cards of this column, or null. */
  slotAt: number | null
  slotHeight: number
  onAdd: () => void
}

export function BoardColumn({ column, cards, today, activeId, slotAt, slotHeight, onAdd }: Props) {
  const [shown, setShown] = useState(PAGE)
  const visible = cards.slice(0, shown)

  return (
    <section aria-label={STAGE_LABEL[column.stage]} data-stage={column.stage} className="rounded-[14px] bg-white p-3 shadow-panel">
      <header className="mb-2 flex items-center gap-2">
        <i className="size-2.5 rounded-full" style={{ background: STAGE_COLOR[column.stage] }} />
        <h3 className="text-sm font-semibold">{STAGE_LABEL[column.stage]}</h3>
        <span className="text-xs text-muted">{column.count}</span>
        <button aria-label={`Add deal to ${STAGE_LABEL[column.stage]}`} onClick={onAdd} className="ml-auto grid size-6 place-items-center rounded-lg bg-page">
          <Plus size={14} />
        </button>
      </header>
      <div className="mb-2.5 flex justify-between text-[11px] text-muted">
        <span>Value<b className="block text-[13px] text-midnight"><Money cents={column.value_cents} short /></b></span>
        <span className="text-right">Expected<b className="block text-[13px] text-midnight"><Money cents={column.expected_revenue_cents} short /></b></span>
      </div>
      <div data-cards className="max-h-[calc(100vh-380px)] min-h-16 overflow-y-auto">
        {rows(visible, activeId, slotAt).map((row) =>
          row === "slot" ? <DropSlot key="slot" height={slotHeight} /> : <DraggableCard key={row.id} card={row} today={today} />,
        )}
        {cards.length > shown && (
          <Button variant="ghost" className="w-full" onClick={() => setShown(shown + PAGE)}>Show more</Button>
        )}
      </div>
      <button onClick={onAdd} className="flex w-full items-center justify-center gap-1.5 rounded-[10px] p-2 text-[13px] font-medium text-muted hover:bg-page">
        <Plus size={14} aria-hidden />Add deal
      </button>
    </section>
  )
}

/** The cards in order, with the slot placed before the nth card that is not being dragged. */
function rows(cards: Card[], activeId: number | null, slotAt: number | null): (Card | "slot")[] {
  const out: (Card | "slot")[] = []
  let others = 0
  for (const card of cards) {
    if (card.id !== activeId) {
      if (others === slotAt) out.push("slot")
      others++
    }
    out.push(card)
  }
  if (slotAt !== null && slotAt >= others) out.push("slot")
  return out
}
