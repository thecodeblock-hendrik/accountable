import { cn } from "@/lib/cn"

import { Panel } from "./ui/Panel"

export function Block({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-[10px] bg-page", className)} />
}

/** Grey shapes in place of a page while its data loads. */
export function PageSkeleton({ tiles = 0, panels = 0, columns = 0 }: { tiles?: number; panels?: number; columns?: number }) {
  return (
    <div role="status" aria-label="Loading" className="grid gap-3">
      {tiles > 0 && (
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${tiles}, minmax(0, 1fr))` }}>
          {Array.from({ length: tiles }, (_, i) => <Panel key={i}><Block className="h-[88px]" /></Panel>)}
        </div>
      )}
      {panels > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: panels }, (_, i) => <Panel key={i}><Block className="h-[230px]" /></Panel>)}
        </div>
      )}
      {columns > 0 && (
        <div className="grid grid-cols-6 gap-2.5">
          {Array.from({ length: columns }, (_, i) => <Panel key={i} className="p-3"><Block className="h-[320px]" /></Panel>)}
        </div>
      )}
    </div>
  )
}

export function ErrorNote({ error }: { error: Error }) {
  return <p role="alert" className="rounded-[10px] bg-tint-rasp px-3 py-2 text-[13px] font-medium text-ink-rasp">{error.message}</p>
}
