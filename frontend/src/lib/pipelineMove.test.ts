import type { Card, Column, Pipeline, Stage } from "@/api/types"

import { applyMove, fullIndex } from "./pipelineMove"

const card = (id: number, stage: Stage, value: number, probability: number, close = "2027-02-01"): Card => ({
  id, name: `D${id}`, organization_id: 1, organization_name: "Acme", contact_id: 1, contact_name: "Ann",
  stage, value_cents: value, probability, close_date: close, is_late: false, follow_up_date: null,
})

function board(): Pipeline {
  const by: Record<Stage, Card[]> = {
    new: [card(1, "new", 1000, 10), card(2, "new", 2000, 10), card(3, "new", 3000, 10)],
    qualified: [card(4, "qualified", 5000, 25)],
    proposal: [], negotiation: [], won: [], lost: [],
  }
  const columns: Column[] = (Object.keys(by) as Stage[]).map((stage) => ({
    stage, count: by[stage].length, cards: by[stage],
    value_cents: by[stage].reduce((n, c) => n + c.value_cents, 0),
    expected_revenue_cents: by[stage].reduce((n, c) => n + Math.round((c.value_cents * c.probability) / 100), 0),
  }))
  return { today: "2026-12-17", columns, totals: { open_value_cents: 11000, expected_revenue_cents: 0, open_count: 4, open_value_by_stage: {} } }
}

const ids = (b: Pipeline, s: Stage) => b.columns.find((c) => c.stage === s)!.cards.map((c) => c.id)

test("a move within a column reorders and keeps the figures", () => {
  const after = applyMove(board(), 3, "new", 0)
  expect(ids(after, "new")).toEqual([3, 1, 2])
  expect(after.totals.open_value_cents).toBe(11000)
  expect(after.columns[0].cards[0].probability).toBe(10)
})

test("a move to another column takes its probability and updates both columns and the board", () => {
  const after = applyMove(board(), 2, "qualified", 0)
  expect(ids(after, "new")).toEqual([1, 3])
  expect(ids(after, "qualified")).toEqual([2, 4])
  const moved = after.columns[1].cards[0]
  expect(moved.probability).toBe(25)
  expect(after.columns[0].value_cents).toBe(4000)
  expect(after.columns[1].value_cents).toBe(7000)
  expect(after.columns[1].expected_revenue_cents).toBe(500 + 1250)
  expect(after.totals.open_count).toBe(4)
})

test("a move to Won sets today as the close date and leaves the open totals", () => {
  const after = applyMove(board(), 1, "won", 0)
  expect(after.columns[4].cards[0].close_date).toBe("2026-12-17")
  expect(after.totals.open_count).toBe(3)
  expect(after.totals.open_value_cents).toBe(10000)
})

test("fullIndex maps a place among visible cards to a place among all cards", () => {
  const full = [10, 11, 12, 13, 14]
  expect(fullIndex(full, [11, 13], 0)).toBe(1)
  expect(fullIndex(full, [11, 13], 1)).toBe(3)
  expect(fullIndex(full, [11, 13], 2)).toBe(4)
  expect(fullIndex(full, [], 0)).toBe(5)
  expect(fullIndex(full, full, 5)).toBe(5)
})
