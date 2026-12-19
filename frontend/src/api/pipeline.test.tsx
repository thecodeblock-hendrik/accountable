import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"

import type { Card, Pipeline, Stage } from "./types"
import { PIPELINE_KEY, useMoveDeal } from "./pipeline"

const card = (id: number, stage: Stage): Card => ({
  id, name: `D${id}`, organization_id: 1, organization_name: "Acme", contact_id: 1, contact_name: "Ann",
  stage, value_cents: 1000, probability: 10, close_date: "2027-02-01", is_late: false, follow_up_date: null,
})
const col = (stage: Stage, cards: Card[]) => ({ stage, count: cards.length, value_cents: cards.length * 1000, expected_revenue_cents: cards.length * 100, cards })
const BOARD: Pipeline = {
  today: "2026-12-17",
  totals: { open_value_cents: 2000, expected_revenue_cents: 200, open_count: 2, open_value_by_stage: {} },
  columns: [col("new", [card(1, "new"), card(2, "new")]), col("qualified", []), col("proposal", []), col("negotiation", []), col("won", []), col("lost", [])],
}

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(PIPELINE_KEY, BOARD)
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  return { client, ...renderHook(() => useMoveDeal(), { wrapper }) }
}
const cached = (client: QueryClient) => client.getQueryData<Pipeline>(PIPELINE_KEY)!

test("a drop updates the cards and totals before the server replies", async () => {
  vi.stubGlobal("fetch", () => new Promise(() => {}))
  const { client, result } = setup()
  act(() => result.current.mutate({ id: 1, stage: "won", index: 0 }))
  await waitFor(() => expect(cached(client).columns[4].cards.map((c) => c.id)).toEqual([1]))
  expect(cached(client).totals.open_count).toBe(1)
  expect(cached(client).columns[0].count).toBe(1)
})

test("a failed move puts the board back", async () => {
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({ detail: "no" }) }))
  const { client, result } = setup()
  act(() => result.current.mutate({ id: 1, stage: "won", index: 0 }))
  await waitFor(() => expect(result.current.isError).toBe(true))
  expect(cached(client)).toEqual(BOARD)
})
