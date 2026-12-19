import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"

import { ContactForm } from "./ContactForm"

test("editing shows the contact's organization once the list loads", async () => {
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([{ id: 1, name: "Acme" }, { id: 2, name: "Beta" }]) }))
  const contact = { id: 1, name: "Bob", email: "", phone: "", job_title: "", organization_id: 2, status: "lead" as const, organization_name: "Beta", deal_count: 0 }
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ContactForm contact={contact} open onClose={() => {}} />
    </QueryClientProvider>,
  )
  await screen.findByRole("option", { name: "Beta" })
  expect(screen.getByLabelText(/Organization/)).toHaveValue("2")
})
