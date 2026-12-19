import { cn } from "@/lib/cn"
import { STAGE_CLASS, STAGE_LABEL, STATUS_CLASS, STATUS_LABEL, type Stage, type Status } from "@/theme/stages"

const PILL = "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"

export function StageTag({ stage }: { stage: Stage }) {
  return <span className={cn(PILL, STAGE_CLASS[stage])}>{STAGE_LABEL[stage]}</span>
}

export function StatusTag({ status }: { status: Status }) {
  return <span className={cn(PILL, STATUS_CLASS[status])}>{STATUS_LABEL[status]}</span>
}

export function LateTag() {
  return <span className="whitespace-nowrap rounded-full bg-raspberry px-2 py-px text-[11px] font-semibold text-white">Late</span>
}
