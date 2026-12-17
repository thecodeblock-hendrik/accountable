import type { Card } from "@/api/types"

import { matchesSearch } from "./search"

export const CHIPS = ["all", "late", "month", "follow_up"] as const
export type Chip = (typeof CHIPS)[number]

export const CHIP_LABEL: Record<Chip, string> = {
  all: "All deals",
  late: "Late",
  month: "Closing this month",
  follow_up: "Has follow-up",
}

const isOpen = (c: Card) => c.stage !== "won" && c.stage !== "lost"

export function chipMatches(card: Card, chip: Chip, today: string): boolean {
  if (chip === "late") return card.is_late
  if (chip === "month") return isOpen(card) && card.close_date.slice(0, 7) === today.slice(0, 7)
  if (chip === "follow_up") return card.follow_up_date !== null
  return true
}

export function cardMatches(card: Card, chip: Chip, query: string, today: string): boolean {
  return chipMatches(card, chip, today) && matchesSearch([card.name, card.organization_name, card.contact_name], query)
}
