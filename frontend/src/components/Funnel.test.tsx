import { render, screen } from "@testing-library/react"

import { Funnel } from "./Funnel"
import { KpiTile } from "./KpiTile"

const steps = [
  { stage: "new" as const, count: 10, value_cents: 100_000_00 },
  { stage: "qualified" as const, count: 8, value_cents: 80_000_00 },
  { stage: "proposal" as const, count: 5, value_cents: 40_000_00 },
  { stage: "negotiation" as const, count: 3, value_cents: 30_000_00 },
  { stage: "won" as const, count: 1, value_cents: 10_000_00 },
]

test("segment widths follow values, and the joins show the share that goes on", () => {
  const { container } = render(<Funnel steps={steps} />)
  const paths = [...container.querySelectorAll("path")]
  const topWidth = (d: string) => {
    const [a, b] = d.split(" L")
    return Number(b.split(",")[0]) - Number(a.replace("M", "").split(",")[0])
  }
  const widths = paths.map((p) => topWidth(p.getAttribute("d")!))
  expect(widths[0]).toBeGreaterThan(widths[1])
  expect(widths[1]).toBeGreaterThan(widths[2])
  expect(widths[1] / widths[0]).toBeCloseTo(0.8 * (430 - 118) / (430 - 118), 1)
  expect(screen.getByText("80%")).toBeInTheDocument()
  expect(screen.getByText("50%")).toBeInTheDocument()
  expect(screen.getByText("10%", { selector: "b" })).toBeInTheDocument()
})

test("the change chip is green when up and Raspberry when down", () => {
  const { rerender } = render(<KpiTile label="Won" figure="3" change={20} />)
  expect(screen.getByText("20%")).toHaveClass("text-[#036046]")
  rerender(<KpiTile label="Won" figure="3" change={-10} />)
  expect(screen.getByText("10%")).toHaveClass("text-ink-rasp")
  rerender(<KpiTile label="Won" figure="3" />)
  expect(screen.queryByText(/%/)).toBeNull()
})
