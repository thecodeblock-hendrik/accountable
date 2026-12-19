import { useQuery } from "@tanstack/react-query"

import { api } from "./client"
import type { DeletionImpact } from "./types"

export type RecordKind = "organization" | "contact" | "deal"

export function useDeletionImpact(kind: RecordKind, id: number | null) {
  return useQuery({
    queryKey: ["deletion-impact", kind, id],
    queryFn: () => api<DeletionImpact>(`/deletion-impact/${kind}/${id}`),
    enabled: id !== null,
    gcTime: 0,
  })
}
