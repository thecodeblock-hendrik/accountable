import { Pencil } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"

import { contacts } from "@/api/contacts"
import { useContactDeals } from "@/api/deals"
import { Avatar } from "@/components/Avatar"
import { DealList } from "@/components/DealList"
import { Details, Section } from "@/components/Section"
import { StatusTag } from "@/components/Tags"
import { Timeline } from "@/components/Timeline"
import { Button } from "@/components/ui/Button"

import { ErrorNote, PageSkeleton } from "@/components/Skeleton"

import { Page } from "../Page"
import { ContactForm } from "./ContactForm"

export function ContactDetail() {
  const id = Number(useParams().id)
  const { data: contact, error } = contacts.useOne(id)
  const { data: deals } = useContactDeals(id)
  const [editing, setEditing] = useState(false)

  if (error) return <Page title="Contact"><ErrorNote error={error} /></Page>
  if (!contact) return <Page title="Contact"><PageSkeleton panels={2} /></Page>

  return (
    <Page title={contact.name}>
      <Section
        title="Details"
        action={<Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden />Edit</Button>}
      >
        <div className="mb-3 flex items-center gap-3">
          <Avatar name={contact.name} size={44} />
          <StatusTag status={contact.status} />
        </div>
        <Details
          rows={[
            ["Organization", <Link key="o" to={`/organizations/${contact.organization_id}`} className="font-semibold">{contact.organization_name}</Link>],
            ["Job title", contact.job_title],
            ["Email", contact.email],
            ["Phone", contact.phone],
          ]}
        />
      </Section>
      <Section title={`Deals (${deals?.length ?? 0})`}>
        <DealList deals={deals} />
      </Section>
      <Timeline owner="contacts" id={contact.id} logTarget={{ contact_id: contact.id }} />
      {editing && <ContactForm key={contact.id} contact={contact} open onClose={() => setEditing(false)} />}
    </Page>
  )
}
