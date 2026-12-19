import { useState } from "react"
import { Link } from "react-router"

import { contacts } from "@/api/contacts"
import type { Contact } from "@/api/types"
import { Avatar } from "@/components/Avatar"
import { ConfirmDelete } from "@/components/ConfirmDelete"
import { DataTable } from "@/components/DataTable"
import { FilterChips } from "@/components/FilterChips"
import { StatusTag } from "@/components/Tags"
import { columnHelper } from "@/components/tableFeatures"
import { STATUSES, STATUS_LABEL, type Status } from "@/theme/stages"

import { Page } from "./Page"
import { ContactForm } from "./contacts/ContactForm"

const col = columnHelper<Contact>()
const columns = col.columns([
  col.accessor("name", {
    header: "Name",
    sortFn: "text",
    cell: (c) => (
      <Link to={`/contacts/${c.row.original.id}`} className="flex items-center gap-2.5 font-semibold">
        <Avatar name={c.getValue()} />
        {c.getValue()}
      </Link>
    ),
  }),
  col.accessor("organization_name", {
    header: "Organization",
    sortFn: "text",
    cell: (c) => <Link to={`/organizations/${c.row.original.organization_id}`}>{c.getValue()}</Link>,
  }),
  col.accessor("job_title", { header: "Job title", sortFn: "text" }),
  col.accessor("email", { header: "Email", sortFn: "text" }),
  col.accessor("phone", { header: "Phone", cell: (c) => <span className="font-mono text-xs">{c.getValue()}</span> }),
  col.accessor("status", { header: "Status", cell: (c) => <StatusTag status={c.getValue()} /> }),
])

const searchFields = (c: Contact) => [c.name, c.email, c.phone, c.job_title, c.organization_name]
const STATUS_OPTIONS = [{ value: "all" as const, label: "All" }, ...STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))]

export function Contacts() {
  const { data, error } = contacts.useList()
  const remove = contacts.useDelete()
  const [status, setStatus] = useState<Status | "all">("all")
  const [editing, setEditing] = useState<Contact | "new" | null>(null)
  const [deleting, setDeleting] = useState<Contact | null>(null)

  return (
    <Page title="Contacts">
      <DataTable
        data={data}
        error={error}
        noneText="No contacts yet."
        columns={columns}
        searchFields={searchFields}
        searchLabel="Search contacts"
        addLabel="Add contact"
        emptyText="No contacts match. Try another search or add one."
        toolbar={<FilterChips label="Status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />}
        filter={status === "all" ? undefined : (c) => c.status === status}
        onAdd={() => setEditing("new")}
        onEdit={setEditing}
        onDelete={setDeleting}
        rowLink={(c) => `/contacts/${c.id}`}
        rowId={(c) => String(c.id)}
        initialSort={[{ id: "name", desc: false }]}
      />
      {editing && (
        <ContactForm key={editing === "new" ? "new" : editing.id} contact={editing === "new" ? null : editing} open onClose={() => setEditing(null)} />
      )}
      <ConfirmDelete kind="contact" label="contact" record={deleting} onClose={() => setDeleting(null)} onConfirm={remove.mutateAsync} />
    </Page>
  )
}
