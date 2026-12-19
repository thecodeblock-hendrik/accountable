import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"

import { DataTable } from "./DataTable"
import { columnHelper } from "./tableFeatures"

type Row = { id: number; name: string; city: string; status: "lead" | "customer" }
const rows: Row[] = [
  { id: 1, name: "Bravo", city: "Durban", status: "lead" },
  { id: 2, name: "alpha", city: "Cape Town", status: "customer" },
  { id: 3, name: "Charlie", city: "Pretoria", status: "customer" },
]
const col = columnHelper<Row>()
const columns = col.columns([
  col.accessor("name", { header: "Name", sortFn: "text" }),
  col.accessor("city", { header: "City", sortFn: "text" }),
])

function setup(filter?: (r: Row) => boolean) {
  render(
    <MemoryRouter>
      <DataTable
        data={rows}
        columns={columns}
        searchFields={(r) => [r.name]}
        searchLabel="Search rows"
        addLabel="Add row"
        emptyText="Nothing here"
        noneText="No rows yet"
        onAdd={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
        rowLink={(r) => `/${r.id}`}
        rowId={(r) => String(r.id)}
        filter={filter}
      />
    </MemoryRouter>,
  )
}

const names = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell")[0].textContent)

test("search is case-insensitive and only looks at the search fields", async () => {
  setup()
  await userEvent.type(screen.getByLabelText("Search rows"), "ALPHA")
  expect(names()).toEqual(["alpha"])
  await userEvent.clear(screen.getByLabelText("Search rows"))
  await userEvent.type(screen.getByLabelText("Search rows"), "durban")
  expect(screen.getByText("Nothing here")).toBeInTheDocument()
})

test("clicking a heading sorts, and clicking again reverses", async () => {
  setup()
  const header = screen.getByRole("button", { name: "Name" })
  await userEvent.click(header)
  expect(names()).toEqual(["alpha", "Bravo", "Charlie"])
  await userEvent.click(header)
  expect(names()).toEqual(["Charlie", "Bravo", "alpha"])
})

test("a filter combines with search", async () => {
  setup((r) => r.status === "customer")
  expect(names()).toEqual(["alpha", "Charlie"])
  await userEvent.type(screen.getByLabelText("Search rows"), "char")
  expect(names()).toEqual(["Charlie"])
})

test("an empty table says so and offers to add one", () => {
  const onAdd = vi.fn()
  render(
    <MemoryRouter>
      <DataTable data={[]} columns={columns} searchFields={() => []} searchLabel="Search rows" addLabel="Add row" emptyText="Nothing here" noneText="No rows yet" onAdd={onAdd} onEdit={() => {}} onDelete={() => {}} rowLink={() => "/"} rowId={() => "1"} />
    </MemoryRouter>,
  )
  expect(screen.getByText("No rows yet")).toBeInTheDocument()
  expect(screen.getAllByRole("button", { name: "Add row" })).toHaveLength(2)
})
