import { useState } from "react"
import { Link } from "react-router"

import { useMarkDone } from "@/api/activities"
import type { Dashboard, FollowUp } from "@/api/types"
import { Avatar } from "@/components/Avatar"
import { Panel } from "@/components/ui/Panel"
import { PanelTitle } from "@/components/ui/PanelTitle"
import { cn } from "@/lib/cn"
import { formatDay } from "@/lib/dates"

type Groups = Dashboard["follow_ups"]
const GROUPS: { key: keyof Groups; title: string }[] = [
  { key: "overdue", title: "Overdue" },
  { key: "today", title: "Today" },
  { key: "next_14_days", title: "Next 14 days" },
]

export function FollowUps({ groups }: { groups: Groups }) {
  const done = useMarkDone()
  const [hidden, setHidden] = useState<number[]>([])
  const none = GROUPS.every((g) => groups[g.key].length === 0)

  return (
    <Panel>
      <PanelTitle title="Follow-ups" note="Tick to mark done" />
      {none && <p className="py-4 text-center font-serif text-lg text-muted">Nothing due in the next 14 days.</p>}
      {GROUPS.map(({ key, title }) => {
        const items = groups[key].filter((f) => !hidden.includes(f.id))
        if (items.length === 0) return null
        return (
          <div key={key}>
            <h3 className="mb-1 mt-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted first:mt-0">
              {title}
              <i className={cn("ml-1 rounded-full bg-page px-[7px] py-px font-mono not-italic tracking-normal", key === "overdue" && "bg-tint-rasp text-ink-rasp")}>{items.length}</i>
            </h3>
            {items.map((f) => (
              <Row key={f.id} item={f} overdue={key === "overdue"} onDone={() => { setHidden((h) => [...h, f.id]); done.mutate(f.id) }} />
            ))}
          </div>
        )
      })}
    </Panel>
  )
}

function Row({ item, overdue, onDone }: { item: FollowUp; overdue: boolean; onDone: () => void }) {
  return (
    <div className="flex items-center gap-2.5 py-[7px]">
      <button aria-label={`Mark done: ${item.description}`} onClick={onDone} className="size-[18px] flex-none rounded-full bg-white shadow-[inset_0_0_0_2px_#CDD8DB] hover:shadow-[inset_0_0_0_2px_#06D6A0]" />
      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-semibold">{item.description}</h4>
        <p className="truncate text-xs text-muted">
          <Link to={`/${item.subject_kind}s/${item.subject_id}`}>{item.subject_name}</Link> · {item.organization_name}
        </p>
      </div>
      <Avatar name={item.contact_name} size={26} />
      <span className={cn("w-12 text-right font-mono text-xs", overdue && "font-semibold text-ink-rasp")}>{formatDay(item.follow_up_date)}</span>
    </div>
  )
}
