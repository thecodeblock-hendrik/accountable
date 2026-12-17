import { useDraggable } from "@dnd-kit/core"

import type { Card } from "@/api/types"
import { cn } from "@/lib/cn"

import { DealCardBody, cardClass } from "./DealCard"

/** A card that can be dragged. Its original place fades with a dashed outline while it is lifted (L3). */
export function DraggableCard({ card, today }: { card: Card; today: string }) {
  const drag = useDraggable({ id: card.id })
  return (
    <article
      ref={drag.setNodeRef}
      data-card-id={card.id}
      className={cn(cardClass(card), drag.isDragging && "opacity-35 outline-2 -outline-offset-2 outline-dashed outline-mist")}
      {...drag.attributes}
      {...drag.listeners}
    >
      <DealCardBody card={card} today={today} />
    </article>
  )
}

/** The dashed slot that shows where the card will land. */
export function DropSlot({ height }: { height: number }) {
  return (
    <div
      aria-hidden
      style={{ height }}
      className="mb-2 grid place-items-center rounded-[10px] bg-[rgba(17,138,178,0.07)] text-xs font-semibold text-cerulean outline-2 -outline-offset-2 outline-dashed outline-cerulean"
    >
      Drop here
    </div>
  )
}

/** The lifted copy that follows the pointer. */
export function LiftedCard({ card, today }: { card: Card; today: string }) {
  return (
    <article className="rotate-[2.5deg] rounded-[10px] bg-white p-2.5 shadow-lift">
      <DealCardBody card={card} today={today} />
    </article>
  )
}
