import type { Stage } from "@/api/types"

/** Where a column and its cards were on screen when the drag started. */
export type ColumnSnapshot = { stage: Stage; left: number; right: number; cards: { id: number; mid: number }[] }

/**
 * The column the point is over and the place in it, counting only the other cards (the dragged
 * card is left out). Uses positions taken before the drag, so the drop slot opening up does not
 * move the answer.
 */
export function dropTarget(columns: ColumnSnapshot[], x: number, y: number, activeId: number): { stage: Stage; index: number } {
  const distance = (c: ColumnSnapshot) => (x < c.left ? c.left - x : x > c.right ? x - c.right : 0)
  const column = columns.reduce((best, c) => (distance(c) < distance(best) ? c : best))
  const others = column.cards.filter((c) => c.id !== activeId)
  return { stage: column.stage, index: others.filter((c) => c.mid < y).length }
}
