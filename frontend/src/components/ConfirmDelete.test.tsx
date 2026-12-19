import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { ConfirmDelete } from "./ConfirmDelete"

function show(impact: object) {
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(impact) }))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ConfirmDelete kind="contact" label="contact" record={{ id: 1, name: "Ann" }} onClose={() => {}} onConfirm={async () => {}} />
    </QueryClientProvider>,
  )
}

test("a blocked delete shows the reason and no delete button", async () => {
  show({ can_delete: false, message: "Ann still has 2 deals. Remove them first.", activity_count: 0 })
  expect(await screen.findByText("Ann still has 2 deals. Remove them first.")).toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "Delete contact" })).toBeNull()
  expect(screen.getAllByRole("button", { name: "Close" }).length).toBeGreaterThan(0)
})

test("an allowed delete shows what goes with it", async () => {
  show({ can_delete: true, message: "Ann will be deleted along with 4 activities.", activity_count: 4 })
  expect(await screen.findByText("Ann will be deleted along with 4 activities.")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Delete contact" })).toBeInTheDocument()
})

test("a delete that fails says so and keeps the dialog open", async () => {
  let closed = false
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ can_delete: true, message: "Ann will be deleted.", activity_count: 0 }) }))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ConfirmDelete kind="contact" label="contact" record={{ id: 1, name: "Ann" }} onClose={() => (closed = true)} onConfirm={() => Promise.reject(new Error("Something went wrong. Try again."))} />
    </QueryClientProvider>,
  )
  await userEvent.click(await screen.findByRole("button", { name: "Delete contact" }))
  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Try again.")
  expect(closed).toBe(false)
})
