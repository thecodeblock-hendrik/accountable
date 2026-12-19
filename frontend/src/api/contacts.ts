import { useQuery } from "@tanstack/react-query"

import { api } from "./client"
import { makeResource } from "./resource"
import type { Contact, ContactIn } from "./types"

export const contacts = makeResource<Contact, ContactIn>("/contacts")

export function useOrganizationContacts(orgId: number) {
  return useQuery({ queryKey: ["/organizations", orgId, "contacts"], queryFn: () => api<Contact[]>(`/organizations/${orgId}/contacts`) })
}
