import { useQuery } from "@tanstack/react-query"

import { api } from "./client"

export type SearchHit = { id: number; name: string; detail: string }
export type SearchResults = { organizations: SearchHit[]; contacts: SearchHit[]; deals: SearchHit[] }
export type Counts = { organizations: number; contacts: number; deals: number; open_deals: number; overdue_follow_ups: number }

export function useSearch(text: string) {
  return useQuery({
    queryKey: ["/search", text],
    queryFn: () => api<SearchResults>(`/search?q=${encodeURIComponent(text)}`),
    enabled: text.trim() !== "",
    placeholderData: (previous) => previous,
  })
}

export function useCounts() {
  return useQuery({ queryKey: ["/counts"], queryFn: () => api<Counts>("/counts") })
}
