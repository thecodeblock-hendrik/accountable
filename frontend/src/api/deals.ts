import { useQuery } from "@tanstack/react-query"

import { api } from "./client"
import { makeResource } from "./resource"
import type { Deal, DealIn } from "./types"

export const deals = makeResource<Deal, DealIn>("/deals")

export function useOrganizationDeals(orgId: number) {
  return useQuery({ queryKey: ["/organizations", orgId, "deals"], queryFn: () => api<Deal[]>(`/organizations/${orgId}/deals`) })
}

export function useContactDeals(contactId: number) {
  return useQuery({ queryKey: ["/deals", "contact", contactId], queryFn: () => api<Deal[]>(`/deals?contact_id=${contactId}`) })
}
