import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { api } from "./client"
import type { Activity, ActivityEdit, ActivityIn } from "./types"

export type TimelineOwner = "organizations" | "contacts" | "deals"

export function useTimeline(owner: TimelineOwner, id: number) {
  return useQuery({ queryKey: ["/timeline", owner, id], queryFn: () => api<Activity[]>(`/${owner}/${id}/timeline`) })
}

/** Today's date from the backend. */
export function useToday() {
  return useQuery({ queryKey: ["/today"], queryFn: () => api<{ today: string }>("/today"), staleTime: 60_000 })
}

function useChange<V>(call: (v: V) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({ mutationFn: call, onSuccess: () => client.invalidateQueries() })
}

export const useLogActivity = () => useChange((body: ActivityIn) => api<Activity>("/activities", { method: "POST", body }))
export const useEditActivity = () => useChange(({ id, body }: { id: number; body: ActivityEdit }) => api<Activity>(`/activities/${id}`, { method: "PUT", body }))
export const useDeleteActivity = () => useChange((id: number) => api<void>(`/activities/${id}`, { method: "DELETE" }))
export const useMarkDone = () => useChange((id: number) => api<Activity>(`/activities/${id}/done`, { method: "POST" }))
