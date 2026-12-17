import type { Stage, Status } from "@/theme/stages"

export type OrganizationIn = { name: string; website: string; industry: string; notes: string }
export type Organization = OrganizationIn & { id: number; contact_count: number; deal_count: number }

export type DeletionImpact = { can_delete: boolean; message: string; activity_count: number }
export type { Stage, Status }

export type ContactIn = {
  name: string
  email: string
  phone: string
  job_title: string
  organization_id: number
  status: Status
}
export type Contact = ContactIn & { id: number; organization_name: string; deal_count: number }

export type DealIn = {
  name: string
  organization_id: number
  contact_id: number
  stage: Stage
  value_cents: number
  probability: number
  close_date: string
}
export type Deal = DealIn & {
  id: number
  organization_name: string
  contact_name: string
  expected_revenue_cents: number
  is_late: boolean
  position: number
}

export type ActivityKind = "note" | "call" | "email" | "stage_change" | "status_change"
export type Activity = {
  id: number
  kind: ActivityKind
  contact_id: number | null
  contact_name: string | null
  deal_id: number | null
  deal_name: string | null
  organization_id: number
  organization_name: string
  description: string
  occurred_at: string
  follow_up_date: string | null
  done: boolean
  is_automatic: boolean
}
export type ActivityIn = {
  kind: "note" | "call" | "email"
  contact_id?: number
  deal_id?: number
  description: string
  occurred_on?: string
  follow_up_date: string | null
}
export type ActivityEdit = Omit<ActivityIn, "contact_id" | "deal_id"> & { occurred_on: string }

export type Card = {
  id: number
  name: string
  organization_id: number
  organization_name: string
  contact_id: number
  contact_name: string
  stage: Stage
  value_cents: number
  probability: number
  close_date: string
  is_late: boolean
  follow_up_date: string | null
}
export type Column = { stage: Stage; count: number; value_cents: number; expected_revenue_cents: number; cards: Card[] }
export type Pipeline = {
  today: string
  totals: { open_value_cents: number; expected_revenue_cents: number; open_count: number; open_value_by_stage: Record<string, number> }
  columns: Column[]
}

export type FollowUp = {
  id: number
  kind: string
  description: string
  follow_up_date: string
  subject_kind: "deal" | "contact"
  subject_id: number
  subject_name: string
  contact_name: string
  organization_name: string
}
export type AttentionDeal = { id: number; name: string; value_cents: number; close_date: string; contact_name: string; days: number }
export type Dashboard = {
  today: string
  tiles: {
    open_value_cents: number
    open_count: number
    expected_revenue_cents: number
    deals_won: number
    revenue_won_cents: number
    previous_deals_won: number
    previous_revenue_won_cents: number
    overdue_follow_ups: number
  }
  months: { month: string; deals_won: number; revenue_won_cents: number }[]
  funnel: { stage: Stage; count: number; value_cents: number }[]
  follow_ups: { overdue: FollowUp[]; today: FollowUp[]; next_14_days: FollowUp[] }
  recent_activity: Activity[]
  needs_attention: { late: AttentionDeal[]; closing_soon: AttentionDeal[] }
}
