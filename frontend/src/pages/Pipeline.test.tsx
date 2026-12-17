import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"

import type { Card, Pipeline as PipelineData, Stage } from "@/api/types"

import { Pipeline } from "./Pipeline"

const card = (id: number, stage: Stage): Card => ({
  id, name: `Deal ${id}`, organization_id: 1, organization_name: "Acme", contact_id: 1, contact_name: "Ann Smith",
  stage, value_cents: 100_000, probability: 10, close_date: "2027-03-01", is_late: id === 1, follow_up_date: null,
})
const column = (stage: Stage, cards: Card[]) => ({
  stage, count: cards.length, value_cents: cards.length * 100_000, expected_revenue_cents: cards.length * 10_000, cards,
})
const many = Array.from({ length: 60 }, (_, i) => card(i + 1, "new"))
const BOARD: PipelineData = {
  today: "2026-12-17",
  totals: { open_value_cents: 6_000_000, expected_revenue_cents: 600_000, open_count: 60, open_value_by_stage: { new: 6_000_000, qualified: 0, proposal: 0, negotiation: 0 } },
  columns: [column("new", many), column("qualified", []), column("proposal", []), column("negotiation", []), column("won", []), column("lost", [])],
}

beforeEach(() => {
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(BOARD) }))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter><Pipeline /></MemoryRouter>
    </QueryClientProvider>,
  )
})

test("a column shows 50 cards and Show more adds the rest, while totals count every deal", async () => {
  const col = await screen.findByRole("region", { name: "New" })
  expect(col.querySelectorAll("article")).toHaveLength(50)
  expect(within(col).getByText("60")).toBeInTheDocument()
  await userEvent.click(within(col).getByRole("button", { name: "Show more" }))
  expect(col.querySelectorAll("article")).toHaveLength(60)
  expect(within(col).queryByRole("button", { name: "Show more" })).toBeNull()
})

test("the Late chip hides other cards but not the totals", async () => {
  await screen.findByRole("region", { name: "New" })
  await userEvent.click(screen.getByRole("button", { name: /^Late/ }))
  expect(document.querySelectorAll("article")).toHaveLength(1)
  expect(screen.getByText("60", { selector: "b span" })).toBeInTheDocument()
})
