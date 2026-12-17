import { ArrowDown, ArrowUp } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/cn"

import { Panel } from "./ui/Panel"

type Props = {
  label: string
  figure: ReactNode
  sub?: string
  /** Whole percent against the period before. Left out when there is nothing to compare with. */
  change?: number | null
  trend?: ReactNode
  alert?: boolean
}

export function KpiTile({ label, figure, sub, change, trend, alert }: Props) {
  return (
    <Panel className="flex flex-col gap-1.5 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted">{label}</span>
        {change !== undefined && change !== null && <ChangeChip change={change} />}
      </div>
      <b className={cn("mt-1 whitespace-nowrap font-mono text-[19px] font-semibold", alert && "text-ink-rasp")}>{figure}</b>
      <div className="flex items-end justify-between gap-1.5">
        <span className="max-w-[110px] text-xs text-muted">{sub}</span>
        {trend}
      </div>
    </Panel>
  )
}

export function ChangeChip({ change }: { change: number }) {
  const up = change >= 0
  const Icon = up ? ArrowUp : ArrowDown
  return (
    <span className={cn("inline-flex items-center gap-0.5 rounded-full py-0.5 pl-1.5 pr-2 text-xs font-semibold", up ? "bg-tint-green text-[#036046]" : "bg-tint-rasp text-ink-rasp")}>
      <Icon size={11} aria-hidden />
      {Math.abs(change)}%
    </span>
  )
}
