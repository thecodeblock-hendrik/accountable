import { Briefcase, Building2, Columns3, LayoutDashboard, Users } from "lucide-react"
import { NavLink } from "react-router"

import { type Counts, useCounts } from "@/api/chrome"
import { cn } from "@/lib/cn"

type Section = { to: string; label: string; icon: typeof Users; end?: boolean; count: (c: Counts) => number; alert?: boolean }

const SECTIONS: Section[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true, count: (c) => c.overdue_follow_ups, alert: true },
  { to: "/organizations", label: "Organizations", icon: Building2, count: (c) => c.organizations },
  { to: "/contacts", label: "Contacts", icon: Users, count: (c) => c.contacts },
  { to: "/deals", label: "Deals", icon: Briefcase, count: (c) => c.deals },
  { to: "/pipeline", label: "Pipeline", icon: Columns3, count: (c) => c.open_deals },
]

export function Wordmark() {
  return (
    <div className="flex items-center gap-2.5 px-2 pb-6 text-lg font-semibold">
      <span className="grid size-[26px] place-items-center rounded-lg bg-sea">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#073B4C" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      Accountable
    </div>
  )
}

export function Sidebar() {
  const { data: counts } = useCounts()
  return (
    <aside className="sticky top-4 flex h-[calc(100vh-32px)] flex-col rounded-2xl bg-white px-3 pb-3.5 pt-5 shadow-panel">
      <Wordmark />
      <nav className="grid gap-[3px]" aria-label="Sections">
        {SECTIONS.map(({ to, label, icon: Icon, end, count, alert }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn("flex items-center gap-2.5 rounded-[10px] px-3 py-[9px] font-medium", isActive ? "bg-sea font-semibold" : "hover:bg-page")
            }
          >
            <Icon size={18} aria-hidden />
            {label}
            <Count value={counts ? count(counts) : null} alert={alert} />
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-2.5 rounded-xl bg-page px-2 py-2.5">
        <span className="grid size-8 place-items-center rounded-full bg-cerulean text-xs font-bold text-white">YA</span>
        <div>
          <b className="block text-[13px]">Your account</b>
          <span className="text-xs text-muted">Local, no sign-in</span>
        </div>
      </div>
    </aside>
  )
}

/** The number beside a section. The overdue count shows only above zero, in Raspberry. */
function Count({ value, alert }: { value: number | null; alert?: boolean }) {
  if (value === null || (alert && value === 0)) return null
  return (
    <span
      aria-hidden
      title={alert ? `${value} overdue follow-ups` : undefined}
      className={cn("ml-auto font-mono text-xs text-muted", alert && "rounded-full bg-raspberry px-[7px] font-semibold text-white")}
    >
      {value}
    </span>
  )
}
