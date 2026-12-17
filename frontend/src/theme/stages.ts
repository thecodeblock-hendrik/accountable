/** Stage and status colors from the brand, with the text color that reads on each. */
export const STAGES = ["new", "qualified", "proposal", "negotiation", "won", "lost"] as const
export type Stage = (typeof STAGES)[number]

export const STAGE_LABEL: Record<Stage, string> = {
  new: "New",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
}

export const STAGE_PROBABILITY: Record<Stage, number> = { new: 10, qualified: 25, proposal: 50, negotiation: 75, won: 100, lost: 0 }

export const STAGE_COLOR: Record<Stage, string> = {
  new: "#CDD8DB",
  qualified: "#118AB2",
  proposal: "#FFC145",
  negotiation: "#F78C6B",
  won: "#06D6A0",
  lost: "#EF476F",
}

export const STAGE_CLASS: Record<Stage, string> = {
  new: "bg-mist text-midnight",
  qualified: "bg-cerulean text-white",
  proposal: "bg-marigold text-midnight",
  negotiation: "bg-coral text-midnight",
  won: "bg-sea text-midnight",
  lost: "bg-raspberry text-white",
}

export const STATUSES = ["lead", "qualified", "customer"] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_LABEL: Record<Status, string> = { lead: "Lead", qualified: "Qualified", customer: "Customer" }

export const STATUS_CLASS: Record<Status, string> = {
  lead: "bg-marigold text-midnight",
  qualified: "bg-cerulean text-white",
  customer: "bg-sea text-midnight",
}
