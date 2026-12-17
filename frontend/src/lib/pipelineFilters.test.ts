import type { Card } from "@/api/types"

import { cardMatches, chipMatches } from "./pipelineFilters"

const TODAY = "2026-12-17"
const card = (over: Partial<Card>): Card => ({
  id: 1, name: "Fleet", organization_id: 1, organization_name: "Acme", contact_id: 1, contact_name: "Ann Smith",
  stage: "proposal", value_cents: 1, probability: 50, close_date: "2027-03-01", is_late: false, follow_up_date: null, ...over,
})

test("each chip picks its deals", () => {
  expect(chipMatches(card({ is_late: true }), "late", TODAY)).toBe(true)
  expect(chipMatches(card({}), "late", TODAY)).toBe(false)
  expect(chipMatches(card({ close_date: "2026-12-28" }), "month", TODAY)).toBe(true)
  expect(chipMatches(card({ close_date: "2027-01-02" }), "month", TODAY)).toBe(false)
  expect(chipMatches(card({ close_date: "2026-12-28", stage: "won" }), "month", TODAY)).toBe(false)
  expect(chipMatches(card({ follow_up_date: "2026-12-20" }), "follow_up", TODAY)).toBe(true)
  expect(chipMatches(card({}), "follow_up", TODAY)).toBe(false)
})

test("search covers name, organization and contact, and combines with a chip", () => {
  expect(cardMatches(card({}), "all", "ACME", TODAY)).toBe(true)
  expect(cardMatches(card({}), "all", "smith", TODAY)).toBe(true)
  expect(cardMatches(card({}), "all", "nothing", TODAY)).toBe(false)
  expect(cardMatches(card({}), "late", "fleet", TODAY)).toBe(false)
})
