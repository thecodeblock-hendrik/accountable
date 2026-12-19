import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { DealForm } from "./DealForm"
import { dealSchema } from "./dealSchema"

const DATA: Record<string, unknown> = {
  "/api/organizations": [{ id: 1, name: "Acme" }, { id: 2, name: "Beta" }],
  "/api/contacts": [
    { id: 10, name: "Ann Acme", organization_id: 1 },
    { id: 20, name: "Bob Beta", organization_id: 2 },
  ],
}
const calls: { url: string; method?: string; body?: string }[] = []

beforeEach(() => {
  calls.length = 0
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    calls.push({ url, method: init?.method, body: init?.body as string })
    const body = init?.method === "POST" ? { id: 1 } : DATA[url]
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) })
  })
})

function open() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <DealForm deal={null} open onClose={() => {}} />
    </QueryClientProvider>,
  )
}

test("required fields show errors and nothing is sent", async () => {
  open()
  await userEvent.click(await screen.findByRole("button", { name: "Save" }))
  expect(await screen.findByText("Enter a name")).toBeInTheDocument()
  expect(screen.getByText("Choose an organization", { selector: "span" })).toBeInTheDocument()
  expect(screen.getByText("Choose a close date")).toBeInTheDocument()
  expect(calls.some((c) => c.method === "POST")).toBe(false)
})

test("the main contact is limited to the chosen organization", async () => {
  open()
  const contact = await screen.findByLabelText(/Main contact/)
  expect(contact).toBeDisabled()
  await screen.findByRole("option", { name: "Beta" })
  await userEvent.selectOptions(screen.getByLabelText(/Organization/), "2")
  expect(within(contact).getByRole("option", { name: "Bob Beta" })).toBeInTheDocument()
  expect(within(contact).queryByRole("option", { name: "Ann Acme" })).toBeNull()
})

test("choosing a stage sets its usual probability", async () => {
  open()
  await userEvent.selectOptions(await screen.findByLabelText(/^Stage/), "negotiation")
  expect(screen.getByLabelText(/Probability/)).toHaveValue(75)
})

test("a good form is sent with the value in cents", async () => {
  open()
  await screen.findByRole("option", { name: "Acme" })
  await userEvent.type(screen.getByLabelText(/^Name/), "Fleet")
  await userEvent.selectOptions(screen.getByLabelText(/Organization/), "1")
  await screen.findByRole("option", { name: "Ann Acme" })
  await userEvent.selectOptions(screen.getByLabelText(/Main contact/), "10")
  await userEvent.type(screen.getByLabelText(/Value/), "48000.50")
  await userEvent.type(screen.getByLabelText(/Close date/), "2027-02-01")
  await userEvent.click(screen.getByRole("button", { name: "Save" }))
  await vi.waitFor(() => expect(calls.some((c) => c.method === "POST")).toBe(true))
  expect(JSON.parse(calls.find((c) => c.method === "POST")!.body!)).toMatchObject({
    name: "Fleet", organization_id: 1, contact_id: 10, value_cents: 4800050, probability: 10, stage: "new",
  })
})

test("the value takes Rand to the cent only", () => {
  const base = { name: "x", organization_id: 1, contact_id: 1, stage: "new", probability: 10, close_date: "2027-01-01" }
  expect(dealSchema.safeParse({ ...base, value: "12.505" }).success).toBe(false)
  expect(dealSchema.safeParse({ ...base, value: "abc" }).success).toBe(false)
  expect(dealSchema.safeParse({ ...base, value: "-5" }).success).toBe(false)
  expect(dealSchema.safeParse({ ...base, value: "0" }).data?.value).toBe(0)
  expect(dealSchema.safeParse({ ...base, probability: 101, value: "1" }).success).toBe(false)
})

test("editing shows the deal's organization and main contact once the lists load", async () => {
  const deal = {
    id: 1, name: "Fleet", organization_id: 2, contact_id: 20, stage: "new" as const, value_cents: 100, probability: 10,
    close_date: "2027-02-01", organization_name: "Beta", contact_name: "Bob Beta", expected_revenue_cents: 10, is_late: false, position: 0,
  }
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DealForm deal={deal} open onClose={() => {}} />
    </QueryClientProvider>,
  )
  await screen.findByRole("option", { name: "Bob Beta" })
  expect(screen.getByLabelText(/Organization/)).toHaveValue("2")
  expect(screen.getByLabelText(/Main contact/)).toHaveValue("20")
})
