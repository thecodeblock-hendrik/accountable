import { changePercent, overallPercentage, stepPercentages } from "./funnel"

const funnel = [
  { stage: "new", count: 10, value_cents: 1000 },
  { stage: "qualified", count: 8, value_cents: 800 },
  { stage: "proposal", count: 5, value_cents: 500 },
  { stage: "negotiation", count: 3, value_cents: 300 },
  { stage: "won", count: 1, value_cents: 125 },
]

test("the percentage between stages", () => {
  expect(stepPercentages(funnel)).toEqual([null, 80, 63, 60, 42])
})

test("the share reaching Won", () => {
  expect(overallPercentage(funnel)).toBe(13)
  expect(overallPercentage([])).toBe(0)
})

test("change against the period before", () => {
  expect(changePercent(150, 100)).toBe(50)
  expect(changePercent(50, 100)).toBe(-50)
  expect(changePercent(5, 0)).toBeNull()
})
