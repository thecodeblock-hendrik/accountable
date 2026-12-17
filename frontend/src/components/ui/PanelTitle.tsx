import type { ReactNode } from "react"

/** A panel's heading, with a note or link at the right. */
export function PanelTitle({ title, note }: { title: string; note?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-baseline justify-between gap-3">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {note && <span className="text-xs text-muted">{note}</span>}
    </div>
  )
}
