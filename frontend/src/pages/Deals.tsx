import { useState } from "react"
import { Link } from "react-router"

import { deals } from "@/api/deals"
import type { Deal } from "@/api/types"
import { ConfirmDelete } from "@/components/ConfirmDelete"
import { DataTable } from "@/components/DataTable"
import { Money } from "@/components/Money"
import { LateTag, StageTag } from "@/components/Tags"
import { columnHelper } from "@/components/tableFeatures"
import { formatDate } from "@/lib/dates"
import { STAGES } from "@/theme/stages"

import { Page } from "./Page"
import { DealForm } from "./deals/DealForm"

const col = columnHelper<Deal>()
const columns = col.columns([
  col.accessor("name", {
    header: "Deal",
    sortFn: "text",
    cell: (c) => <Link to={`/deals/${c.row.original.id}`} className="font-semibold">{c.getValue()}</Link>,
  }),
  col.accessor("organization_name", {
    header: "Organization",
    sortFn: "text",
    cell: (c) => <Link to={`/organizations/${c.row.original.organization_id}`}>{c.getValue()}</Link>,
  }),
  col.accessor("contact_name", {
    header: "Contact",
    sortFn: "text",
    cell: (c) => <Link to={`/contacts/${c.row.original.contact_id}`}>{c.getValue()}</Link>,
  }),
  col.accessor((d) => STAGES.indexOf(d.stage), { id: "stage", header: "Stage", cell: (c) => <StageTag stage={c.row.original.stage} /> }),
  col.accessor("value_cents", { header: "Value", cell: (c) => <Money cents={c.getValue()} /> }),
  col.accessor("probability", { header: "Probability", cell: (c) => <span className="font-mono">{c.getValue()}%</span> }),
  col.accessor("expected_revenue_cents", { header: "Expected", cell: (c) => <Money cents={c.getValue()} /> }),
  col.accessor("close_date", {
    header: "Close date",
    cell: (c) => (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <span className="font-mono text-xs">{formatDate(c.getValue())}</span>
        {c.row.original.is_late && <LateTag />}
      </span>
    ),
  }),
])

const searchFields = (d: Deal) => [d.name, d.organization_name, d.contact_name]

export function Deals() {
  const { data, error } = deals.useList()
  const remove = deals.useDelete()
  const [editing, setEditing] = useState<Deal | "new" | null>(null)
  const [deleting, setDeleting] = useState<Deal | null>(null)

  return (
    <Page title="Deals">
      <DataTable
        data={data}
        error={error}
        noneText="No deals yet."
        columns={columns}
        searchFields={searchFields}
        searchLabel="Search deals"
        addLabel="Add deal"
        emptyText="No deals match. Try another search or add one."
        onAdd={() => setEditing("new")}
        onEdit={setEditing}
        onDelete={setDeleting}
        rowLink={(d) => `/deals/${d.id}`}
        rowId={(d) => String(d.id)}
        initialSort={[{ id: "close_date", desc: false }]}
      />
      {editing && <DealForm key={editing === "new" ? "new" : editing.id} deal={editing === "new" ? null : editing} open onClose={() => setEditing(null)} />}
      <ConfirmDelete kind="deal" label="deal" record={deleting} onClose={() => setDeleting(null)} onConfirm={remove.mutateAsync} />
    </Page>
  )
}
