import { useState } from "react"
import { Link } from "react-router"

import { organizations } from "@/api/organizations"
import type { Organization } from "@/api/types"
import { ConfirmDelete } from "@/components/ConfirmDelete"
import { DataTable } from "@/components/DataTable"
import { columnHelper } from "@/components/tableFeatures"

import { Page } from "./Page"
import { OrganizationForm } from "./organizations/OrganizationForm"

const col = columnHelper<Organization>()
const columns = col.columns([
  col.accessor("name", {
    header: "Name",
    sortFn: "text",
    cell: (c) => <Link to={`/organizations/${c.row.original.id}`} className="font-semibold">{c.getValue()}</Link>,
  }),
  col.accessor("industry", { header: "Industry", sortFn: "text" }),
  col.accessor("website", { header: "Website", sortFn: "text" }),
  col.accessor("contact_count", { header: "Contacts", cell: (c) => <span className="font-mono">{c.getValue()}</span> }),
  col.accessor("deal_count", { header: "Deals", cell: (c) => <span className="font-mono">{c.getValue()}</span> }),
])

const searchFields = (o: Organization) => [o.name, o.industry, o.website]

export function Organizations() {
  const { data, error } = organizations.useList()
  const remove = organizations.useDelete()
  const [editing, setEditing] = useState<Organization | "new" | null>(null)
  const [deleting, setDeleting] = useState<Organization | null>(null)

  return (
    <Page title="Organizations">
      <DataTable
        data={data}
        error={error}
        noneText="No organizations yet."
        columns={columns}
        searchFields={searchFields}
        searchLabel="Search organizations"
        addLabel="Add organization"
        emptyText="No organizations yet. Add the first one."
        onAdd={() => setEditing("new")}
        onEdit={setEditing}
        onDelete={setDeleting}
        rowLink={(o) => `/organizations/${o.id}`}
        rowId={(o) => String(o.id)}
        initialSort={[{ id: "name", desc: false }]}
      />
      {editing && (
        <OrganizationForm
          key={editing === "new" ? "new" : editing.id}
          organization={editing === "new" ? null : editing}
          open
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDelete kind="organization" label="organization" record={deleting} onClose={() => setDeleting(null)} onConfirm={remove.mutateAsync} />
    </Page>
  )
}
