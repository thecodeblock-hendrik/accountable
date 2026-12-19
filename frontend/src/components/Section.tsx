import type { ReactNode } from "react"

import { Panel } from "./ui/Panel"

/** A titled panel, with an optional action on the right. */
export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Panel className="mb-3">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </Panel>
  )
}

export function Details({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[140px_1fr] gap-y-2">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd className="whitespace-pre-line">{value || "None"}</dd>
        </div>
      ))}
    </dl>
  )
}

export function EmptyLine({ children }: { children: ReactNode }) {
  return <p className="py-4 text-center font-serif text-lg text-muted">{children}</p>
}
