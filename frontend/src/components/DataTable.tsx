import { type ColumnDef, type SortingState, useTable } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { type ReactNode, useDeferredValue, useMemo, useState } from "react"
import { useNavigate } from "react-router"

import { matchesSearch } from "@/lib/search"

import { Button } from "./ui/Button"
import { ErrorNote } from "./Skeleton"
import { Panel } from "./ui/Panel"
import { features } from "./tableFeatures"

type Props<T extends object> = {
  data: T[] | undefined
  columns: ColumnDef<typeof features, T>[]
  searchFields: (row: T) => (string | null | undefined)[]
  searchLabel: string
  addLabel: string
  onAdd: () => void
  onEdit: (row: T) => void
  onDelete: (row: T) => void
  rowLink: (row: T) => string
  rowId: (row: T) => string
  initialSort?: SortingState
  filter?: (row: T) => boolean
  toolbar?: ReactNode
  /** Shown when search or a filter leaves nothing. */
  emptyText: string
  /** Shown when the table has no records at all. */
  noneText: string
  error?: Error | null
}

export function DataTable<T extends object>(p: Props<T>) {
  const [query, setQuery] = useState("")
  const deferred = useDeferredValue(query)
  const [sorting, setSorting] = useState<SortingState>(p.initialSort ?? [])
  const navigate = useNavigate()

  const rows = useMemo(
    () => (p.data ?? []).filter((r) => (p.filter ? p.filter(r) : true) && matchesSearch(p.searchFields(r), deferred)),
    [p.data, p.filter, p.searchFields, deferred],
  )
  const table = useTable({
    features,
    columns: p.columns,
    data: rows,
    getRowId: p.rowId,
    state: { sorting },
    onSortingChange: setSorting,
    enableSortingRemoval: false,
  })

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <div className="flex max-w-[360px] flex-1 items-center gap-2.5 rounded-xl bg-white px-3.5 py-2 text-muted shadow-panel">
          <Search size={16} aria-hidden />
          <input
            aria-label={p.searchLabel}
            placeholder={p.searchLabel}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-midnight outline-none placeholder:text-muted"
          />
        </div>
        {p.toolbar}
        <div className="flex-1" />
        <Button onClick={p.onAdd}>
          <Plus size={16} aria-hidden />
          {p.addLabel}
        </Button>
      </div>
      <Panel className="p-3">
        {p.error ? <ErrorNote error={p.error} /> : p.data === undefined ? <Skeleton /> : (
          <table className="w-full border-separate border-spacing-y-0.5 text-left">
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => {
                    const sorted = header.column.getIsSorted()
                    return (
                      <th key={header.id} aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"} className="px-3 py-2 text-xs font-semibold text-muted">
                        <button className="inline-flex items-center gap-1" onClick={header.column.getToggleSortingHandler()}>
                          <table.FlexRender header={header} />
                          {sorted === "asc" && <ArrowUp size={12} aria-hidden />}
                          {sorted === "desc" && <ArrowDown size={12} aria-hidden />}
                        </button>
                      </th>
                    )
                  })}
                  <th className="w-20" />
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="group cursor-pointer hover:bg-page" onClick={() => navigate(p.rowLink(row.original))}>
                  {row.getAllCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-2.5 first:rounded-l-[10px]">
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                  <td className="rounded-r-[10px] px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      <IconButton label="Edit" onClick={() => p.onEdit(row.original)}><Pencil size={15} /></IconButton>
                      <IconButton label="Delete" onClick={() => p.onDelete(row.original)}><Trash2 size={15} /></IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {p.data !== undefined && rows.length === 0 && (
          <div className="py-10 text-center">
            <p className="font-serif text-xl text-muted">{p.data.length === 0 ? p.noneText : p.emptyText}</p>
            {p.data.length === 0 && <Button className="mt-3" onClick={p.onAdd}>{p.addLabel}</Button>}
          </div>
        )}
      </Panel>
    </div>
  )
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} className="rounded-lg p-1.5 text-muted hover:bg-white hover:text-midnight">
      {children}
    </button>
  )
}

function Skeleton() {
  return (
    <div aria-label="Loading" className="grid gap-2 p-1">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-9 animate-pulse rounded-[10px] bg-page" />
      ))}
    </div>
  )
}
