import { Pencil } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"

import { deals } from "@/api/deals"
import { Money } from "@/components/Money"
import { Details, Section } from "@/components/Section"
import { LateTag, StageTag } from "@/components/Tags"
import { Timeline } from "@/components/Timeline"
import { Button } from "@/components/ui/Button"
import { formatDate } from "@/lib/dates"

import { ErrorNote, PageSkeleton } from "@/components/Skeleton"

import { Page } from "../Page"
import { DealForm } from "./DealForm"

export function DealDetail() {
  const id = Number(useParams().id)
  const { data: deal, error } = deals.useOne(id)
  const [editing, setEditing] = useState(false)

  if (error) return <Page title="Deal"><ErrorNote error={error} /></Page>
  if (!deal) return <Page title="Deal"><PageSkeleton panels={2} /></Page>

  return (
    <Page title={deal.name}>
      <Section
        title="Details"
        action={<Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden />Edit</Button>}
      >
        <div className="mb-3 flex items-center gap-2">
          <StageTag stage={deal.stage} />
          {deal.is_late && <LateTag />}
        </div>
        <Details
          rows={[
            ["Organization", <Link key="o" to={`/organizations/${deal.organization_id}`} className="font-semibold">{deal.organization_name}</Link>],
            ["Main contact", <Link key="c" to={`/contacts/${deal.contact_id}`} className="font-semibold">{deal.contact_name}</Link>],
            ["Value", <Money key="v" cents={deal.value_cents} />],
            ["Probability", <span key="p" className="font-mono">{deal.probability}%</span>],
            ["Expected revenue", <Money key="e" cents={deal.expected_revenue_cents} />],
            ["Close date", <span key="d" className="font-mono">{formatDate(deal.close_date)}</span>],
          ]}
        />
      </Section>
      <Timeline owner="deals" id={deal.id} logTarget={{ deal_id: deal.id }} />
      {editing && <DealForm key={deal.id} deal={deal} open onClose={() => setEditing(false)} />}
    </Page>
  )
}
