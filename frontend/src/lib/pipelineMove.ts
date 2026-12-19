import type { Card, Column, Pipeline, Stage } from "@/api/types"
import { STAGE_PROBABILITY } from "@/theme/stages"

const OPEN: Stage[] = ["new", "qualified", "proposal", "negotiation"]

/** The same rounding the backend uses: half up to the cent. */
export function expectedCents(valueCents: number, probability: number): number {
  return Math.floor((valueCents * probability + 50) / 100)
}

function rebuild(stage: Stage, cards: Card[]): Column {
  return {
    stage,
    count: cards.length,
    value_cents: cards.reduce((n, c) => n + c.value_cents, 0),
    expected_revenue_cents: cards.reduce((n, c) => n + expectedCents(c.value_cents, c.probability), 0),
    cards,
  }
}

/**
 * The board as it will be once the server has moved a deal. `index` is the place in the target
 * column after the card is taken out of its old place. Mirrors the backend rules R7 and R9.
 */
export function applyMove(board: Pipeline, id: number, stage: Stage, index: number): Pipeline {
  const from = board.columns.find((c) => c.cards.some((card) => card.id === id))!
  const card = from.cards.find((c) => c.id === id)!
  const changed = from.stage !== stage
  const moved: Card = !changed
    ? card
    : {
        ...card,
        stage,
        probability: STAGE_PROBABILITY[stage],
        close_date: stage === "won" ? board.today : card.close_date,
        is_late: stage !== "won" && stage !== "lost" && card.close_date < board.today,
      }

  const columns = board.columns.map((col) => {
    if (col.stage !== from.stage && col.stage !== stage) return col
    const cards = col.cards.filter((c) => c.id !== id)
    if (col.stage === stage) cards.splice(Math.max(0, Math.min(index, cards.length)), 0, moved)
    return rebuild(col.stage, cards)
  })

  const open = columns.filter((c) => OPEN.includes(c.stage))
  return {
    ...board,
    columns,
    totals: {
      open_value_cents: open.reduce((n, c) => n + c.value_cents, 0),
      expected_revenue_cents: open.reduce((n, c) => n + c.expected_revenue_cents, 0),
      open_count: open.reduce((n, c) => n + c.count, 0),
      open_value_by_stage: Object.fromEntries(open.map((c) => [c.stage, c.value_cents])),
    },
  }
}

/**
 * Turn a drop place among the cards on screen into a place among all cards of the column.
 * `full` is every card id in the column without the dragged card, `visible` the ones shown
 * without it (filtered, and limited to 50), and `at` the drop place among the visible ones.
 */
export function fullIndex(full: number[], visible: number[], at: number): number {
  if (visible.length === 0) return full.length
  if (at < visible.length) return full.indexOf(visible[at])
  return full.indexOf(visible[visible.length - 1]) + 1
}
