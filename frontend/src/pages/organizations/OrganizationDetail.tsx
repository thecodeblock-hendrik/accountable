import { Pencil } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"

import { useOrganizationContacts } from "@/api/contacts"
import { useOrganizationDeals } from "@/api/deals"
import { organizations } from "@/api/organizations"
import { Avatar } from "@/components/Avatar"
import { DealList } from "@/components/DealList"
import { Details, EmptyLine, Section } from "@/components/Section"
import { StatusTag } from "@/components/Tags"
import { Timeline } from "@/components/Timeline"
import { Button } from "@/components/ui/Button"

import { ErrorNote, PageSkeleton } from "@/components/Skeleton"

import { Page } from "../Page"
import { ContactForm } from "../contacts/ContactForm"
import { DealForm } from "../deals/DealForm"
import { OrganizationForm } from "./OrganizationForm"

export function OrganizationDetail() {
  const id = Number(useParams().id)
  const { data: org, error } = organizations.useOne(id)
  const { data: contacts } = useOrganizationContacts(id)
  const { data: deals } = useOrganizationDeals(id)
  const [editing, setEditing] = useState(false)
  const [addingContact, setAddingContact] = useState(false)
  const [addingDeal, setAddingDeal] = useState(false)

  if (error) return <Page title="Organization"><ErrorNote error={error} /></Page>
  if (!org) return <Page title="Organization"><PageSkeleton panels={2} /></Page>

  return (
    <Page title={org.name}>
      <Section
        title="Details"
        action={<Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden />Edit</Button>}
      >
        <Details rows={[["Industry", org.industry], ["Website", org.website], ["Notes", org.notes]]} />
      </Section>
      <Section
        title={`Contacts (${contacts?.length ?? 0})`}
        action={<Button variant="secondary" onClick={() => setAddingContact(true)}>Add contact</Button>}
      >
        {contacts?.length === 0 && <EmptyLine>No contacts yet.</EmptyLine>}
        <ul className="grid gap-1">
          {contacts?.map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-[10px] px-2 py-1.5 hover:bg-page">
              <Avatar name={c.name} />
              <Link to={`/contacts/${c.id}`} className="font-semibold">{c.name}</Link>
              <span className="text-muted">{c.job_title}</span>
              <span className="ml-auto"><StatusTag status={c.status} /></span>
            </li>
          ))}
        </ul>
      </Section>
      <Section
        title={`Deals (${deals?.length ?? 0})`}
        action={<Button variant="secondary" onClick={() => setAddingDeal(true)}>Add deal</Button>}
      >
        <DealList deals={deals} />
      </Section>
      <Timeline owner="organizations" id={org.id} />
      {addingDeal && <DealForm deal={null} organizationId={org.id} open onClose={() => setAddingDeal(false)} />}
      {addingContact && <ContactForm contact={null} organizationId={org.id} open onClose={() => setAddingContact(false)} />}
      {editing && <OrganizationForm key={org.id} organization={org} open onClose={() => setEditing(false)} />}
    </Page>
  )
}
