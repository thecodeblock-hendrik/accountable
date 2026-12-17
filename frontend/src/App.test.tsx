import { render, screen } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter } from "react-router"

import { App } from "./App"

test("the shell has every section and the page title", () => {
  vi.stubGlobal("fetch", () => new Promise(() => {}))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/deals"]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  for (const name of ["Dashboard", "Organizations", "Contacts", "Deals", "Pipeline"]) {
    expect(screen.getByRole("link", { name })).toBeInTheDocument()
  }
  expect(screen.getByRole("heading", { name: "Deals" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "New" })).toBeInTheDocument()
})
