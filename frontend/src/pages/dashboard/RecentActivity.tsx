import { differenceInCalendarDays, parseISO } from "date-fns"
import { Link } from "react-router"

import type { Activity } from "@/api/types"
import { KIND_STYLE } from "@/components/Timeline"
import { Panel } from "@/components/ui/Panel"
import { cn } from "@/lib/cn"
import { formatDate } from "@/lib/dates"

/** "Today", "Yesterday", or the date. */
export function dayHeading(date: string, today: string): string {
  const ago = differenceInCalendarDays(parseISO(today), parseISO(date))
  return ago === 0 ? "Today" : ago === 1 ? "Yesterday" : formatDate(date)
}

export function RecentActivity({ items, today }: { items: Activity[]; today: string }) {
  const groups = items.reduce<{ day: string; entries: Activity[] }[]>((acc, a) => {
    const day = a.occurred_at.slice(0, 10)
    const last = acc[acc.length - 1]
    if (last?.day === day) last.entries.push(a)
    else acc.push({ day, entries: [a] })
    return acc
  }, [])

  return (
    <Panel>
      <h2 className="mb-2.5 text-[15px] font-semibold">Recent activity</h2>
      {groups.map((g) => (
        <div key={g.day}>
          <h3 className="mb-1 mt-3.5 text-[11px] font-semibold uppercase tracking-wider text-muted first:mt-0">{dayHeading(g.day, today)}</h3>
          {g.entries.map((a) => {
            const style = KIND_STYLE[a.kind]
            const link = a.deal_id ? `/deals/${a.deal_id}` : `/contacts/${a.contact_id}`
            return (
              <div key={a.id} className="flex gap-2.5 py-1.5">
                <span className={cn("grid size-[26px] flex-none place-items-center rounded-lg", style.tint)}>{style.icon}</span>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium">{a.description}</p>
                  <small className="text-xs text-muted">
                    <Link to={link}>{a.deal_name ?? a.contact_name}</Link> · {a.organization_name}
                  </small>
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </Panel>
  )
}
