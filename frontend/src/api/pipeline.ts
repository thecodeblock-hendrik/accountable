import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { applyMove } from "@/lib/pipelineMove"

import { api } from "./client"
import type { Pipeline, Stage } from "./types"

export const PIPELINE_KEY = ["/pipeline"]

export function usePipeline() {
  return useQuery({ queryKey: PIPELINE_KEY, queryFn: () => api<Pipeline>("/pipeline") })
}

type MoveArgs = { id: number; stage: Stage; index: number }

/** Moves a deal. The board changes at once and goes back if the server refuses (L4). */
export function useMoveDeal() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stage, index }: MoveArgs) => api(`/deals/${id}/move`, { method: "POST", body: { stage, index } }),
    onMutate: async ({ id, stage, index }) => {
      await client.cancelQueries({ queryKey: PIPELINE_KEY })
      const before = client.getQueryData<Pipeline>(PIPELINE_KEY)
      if (before) client.setQueryData(PIPELINE_KEY, applyMove(before, id, stage, index))
      return { before }
    },
    onError: (_error, _args, context) => client.setQueryData(PIPELINE_KEY, context?.before),
    onSettled: () => client.invalidateQueries(),
  })
}
