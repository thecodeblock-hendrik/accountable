import { type ColumnSnapshot, dropTarget } from "./dropTarget"

const columns: ColumnSnapshot[] = [
  { stage: "new", left: 0, right: 100, cards: [{ id: 1, mid: 50 }, { id: 2, mid: 150 }, { id: 3, mid: 250 }] },
  { stage: "qualified", left: 110, right: 210, cards: [] },
  { stage: "proposal", left: 220, right: 320, cards: [{ id: 4, mid: 50 }] },
]

test("the place is counted among the other cards by the pointer's height", () => {
  expect(dropTarget(columns, 50, 10, 9)).toEqual({ stage: "new", index: 0 })
  expect(dropTarget(columns, 50, 100, 9)).toEqual({ stage: "new", index: 1 })
  expect(dropTarget(columns, 50, 999, 9)).toEqual({ stage: "new", index: 3 })
})

test("the dragged card does not count in its own column", () => {
  expect(dropTarget(columns, 50, 10, 2)).toEqual({ stage: "new", index: 0 })
  expect(dropTarget(columns, 50, 200, 2)).toEqual({ stage: "new", index: 1 })
  expect(dropTarget(columns, 50, 999, 1)).toEqual({ stage: "new", index: 2 })
})

test("an empty column takes index 0, and the nearest column wins in a gap", () => {
  expect(dropTarget(columns, 150, 500, 1)).toEqual({ stage: "qualified", index: 0 })
  expect(dropTarget(columns, 216, 10, 1)).toEqual({ stage: "proposal", index: 0 })
  expect(dropTarget(columns, 105, 10, 1).stage).toBe("new")
})
