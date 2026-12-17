import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { api } from "./client"

/** List, read, create, update and delete hooks for one kind of record. */
export function makeResource<T extends { id: number }, In>(path: string) {
  const useList = () => useQuery({ queryKey: [path], queryFn: () => api<T[]>(path) })
  const useOne = (id: number) => useQuery({ queryKey: [path, id], queryFn: () => api<T>(`${path}/${id}`) })

  function useChange<V>(call: (v: V) => Promise<unknown>) {
    const client = useQueryClient()
    return useMutation({ mutationFn: call, onSuccess: () => client.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "deletion-impact" }) })
  }

  const useCreate = () => useChange((body: In) => api<T>(path, { method: "POST", body }))
  const useUpdate = () => useChange(({ id, body }: { id: number; body: In }) => api<T>(`${path}/${id}`, { method: "PUT", body }))
  const useDelete = () => useChange((id: number) => api<void>(`${path}/${id}`, { method: "DELETE" }))

  return { useList, useOne, useCreate, useUpdate, useDelete }
}
