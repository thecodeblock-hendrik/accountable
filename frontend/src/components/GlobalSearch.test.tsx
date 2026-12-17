import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter, Route, Routes, useLocation } from "react-router"

import { GlobalSearch } from "./GlobalSearch"

const RESULTS = {
  organizations: [{ id: 1, name: "Sunbird Solar", detail: "Energy" }],
  contacts: [{ id: 2, name: "Sunny Day", detail: "Sunbird Solar" }],
  deals: [],
}

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>
}

beforeEach(() => {
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(RESULTS) }))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <GlobalSearch />
        <Routes><Route path="*" element={<Where />} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
})

test("Ctrl K and Cmd K focus the search", async () => {
  const input = screen.getByLabelText("Search")
  await userEvent.keyboard("{Control>}k{/Control}")
  expect(input).toHaveFocus()
  input.blur()
  await userEvent.keyboard("{Meta>}k{/Meta}")
  expect(input).toHaveFocus()
})

test("results are grouped by kind, and Enter opens the first", async () => {
  await userEvent.type(screen.getByLabelText("Search"), "sun")
  expect(await screen.findByRole("group", { name: "Organizations" })).toBeInTheDocument()
  expect(screen.getByRole("group", { name: "Contacts" })).toBeInTheDocument()
  expect(screen.queryByRole("group", { name: "Deals" })).toBeNull()
  await userEvent.keyboard("{Enter}")
  expect(screen.getByTestId("where")).toHaveTextContent("/organizations/1")
})

test("clicking a result opens it", async () => {
  await userEvent.type(screen.getByLabelText("Search"), "sun")
  await userEvent.click(await screen.findByRole("option", { name: /Sunny Day/ }))
  expect(screen.getByTestId("where")).toHaveTextContent("/contacts/2")
})
