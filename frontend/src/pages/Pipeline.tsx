import { Search } from "lucide-react"
import { useState } from "react"

import { usePipeline } from "@/api/pipeline"
import type { Card, Stage } from "@/api/types"
import { ErrorNote, PageSkeleton } from "@/components/Skeleton"
import { FilterChips } from "@/components/FilterChips"
import { CHIPS, CHIP_LABEL, type Chip, cardMatches, chipMatches } from "@/lib/pipelineFilters"

import { Page } from "./Page"
import { DealForm } from "./deals/DealForm"
import { Board } from "./pipeline/Board"
import { Summary } from "./pipeline/Summary"

export function Pipeline() {
  const { data, error: loadError } = usePipeline()
  const [query, setQuery] = useState("")
  const [chip, setChip] = useState<Chip>("all")
  const [adding, setAdding] = useState<Stage | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (loadError) return <Page title="Pipeline"><ErrorNote error={loadError} /></Page>
  if (!data) return <Page title="Pipeline"><PageSkeleton columns={6} /></Page>
  const all = data.columns.flatMap((c) => c.cards)
  const options = CHIPS.map((c) => ({
    value: c,
    label: CHIP_LABEL[c],
    count: all.filter((card) => chipMatches(card, c, data.today)).length,
  }))

  const visible = Object.fromEntries(
    data.columns.map((c) => [c.stage, c.cards.filter((card) => cardMatches(card, chip, query, data.today))]),
  ) as Record<Stage, Card[]>

  return (
    <Page title="Pipeline" subtitle="Drag a card to change its stage. The totals update as you drop.">
      <Summary totals={data.totals} />
      <div className="mb-3 flex items-center gap-3">
        <div className="flex w-[300px] items-center gap-2.5 rounded-xl bg-white px-3 py-2 text-muted shadow-panel">
          <Search size={16} aria-hidden />
          <input
            aria-label="Search deals"
            placeholder="Search deals"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-midnight outline-none placeholder:text-muted"
          />
        </div>
        <FilterChips label="Filter deals" options={options} value={chip} onChange={setChip} />
      </div>
      {error && <p role="alert" className="mb-3 rounded-[10px] bg-tint-rasp px-3 py-2 text-[13px] font-medium text-ink-rasp">{error}</p>}
      <Board board={data} visible={visible} onAdd={setAdding} onError={setError} />
      {adding && <DealForm deal={null} stage={adding} open onClose={() => setAdding(null)} />}
    </Page>
  )
}
