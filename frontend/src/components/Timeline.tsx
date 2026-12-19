import { ArrowRightLeft, Check, Mail, NotebookPen, Pencil, Phone, Trash2, UserCheck } from "lucide-react"
import { type ReactNode, useState } from "react"
import { Link } from "react-router"

import { type TimelineOwner, useDeleteActivity, useMarkDone, useTimeline, useToday } from "@/api/activities"
import type { Activity, ActivityKind } from "@/api/types"
import { cn } from "@/lib/cn"
import { formatDate, formatDay } from "@/lib/dates"

import { ActivityForm } from "./ActivityForm"
import { EmptyLine, Section } from "./Section"
import { Button } from "./ui/Button"

export const KIND_STYLE: Record<ActivityKind, { icon: ReactNode; tint: string }> = {
  call: { icon: <Phone size={14} />, tint: "bg-[#FDDCCF]" },
  email: { icon: <Mail size={14} />, tint: "bg-[#FFEBC1]" },
  note: { icon: <NotebookPen size={14} />, tint: "bg-page" },
  stage_change: { icon: <ArrowRightLeft size={14} />, tint: "bg-[#CDE8F1]" },
  status_change: { icon: <UserCheck size={14} />, tint: "bg-[#C9F6E8]" },
}

type Props = {
  owner: TimelineOwner
  id: number
  logTarget?: { contact_id: number } | { deal_id: number }
}

/** Newest first. On a contact or deal page it also has the Log activity button. */
export function Timeline({ owner, id, logTarget }: Props) {
  const { data } = useTimeline(owner, id)
  const [logging, setLogging] = useState(false)
  const [editing, setEditing] = useState<Activity | null>(null)

  return (
    <Section
      title="Timeline"
      action={logTarget && <Button variant="secondary" onClick={() => setLogging(true)}>Log activity</Button>}
    >
      {data?.length === 0 && <EmptyLine>Nothing has happened yet.</EmptyLine>}
      <ul className="grid gap-1">
        {data?.map((a) => <Entry key={a.id} activity={a} owner={owner} onEdit={() => setEditing(a)} />)}
      </ul>
      {logging && <ActivityForm target={logTarget} onClose={() => setLogging(false)} />}
      {editing && <ActivityForm key={editing.id} activity={editing} onClose={() => setEditing(null)} />}
    </Section>
  )
}

function Entry({ activity: a, owner, onEdit }: { activity: Activity; owner: TimelineOwner; onEdit: () => void }) {
  const { data: today } = useToday()
  const done = useMarkDone()
  const remove = useDeleteActivity()
  const style = KIND_STYLE[a.kind]
  const overdue = a.follow_up_date && !a.done && today && a.follow_up_date < today.today

  return (
    <li className="flex items-start gap-3 rounded-[10px] px-2 py-2 hover:bg-page">
      <span className={cn("mt-0.5 grid size-[26px] flex-none place-items-center rounded-lg", style.tint)}>{style.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium">{a.description}</p>
        <p className="text-xs text-muted">
          <span className="font-mono">{formatDate(a.occurred_at.slice(0, 10))}</span>
          {owner === "organizations" && <> · {subject(a)}</>}
          {owner === "contacts" && a.organization_name && <> · {a.organization_name}</>}
        </p>
        {a.follow_up_date && (
          <p className={cn("mt-0.5 text-xs", overdue ? "font-semibold text-ink-rasp" : "text-muted")}>
            {a.done ? `Follow-up ${formatDay(a.follow_up_date)}, done` : `${overdue ? "Overdue" : "Follow-up"} ${formatDay(a.follow_up_date)}`}
          </p>
        )}
      </div>
      {a.follow_up_date && !a.done && (
        <Button variant="secondary" className="px-2.5 py-1 text-xs" onClick={() => done.mutate(a.id)}>
          <Check size={13} aria-hidden />Mark done
        </Button>
      )}
      {!a.is_automatic && (
        <div className="flex">
          <button aria-label="Edit activity" onClick={onEdit} className="rounded-lg p-1.5 text-muted hover:bg-white hover:text-midnight"><Pencil size={14} /></button>
          <button aria-label="Delete activity" onClick={() => remove.mutate(a.id)} className="rounded-lg p-1.5 text-muted hover:bg-white hover:text-midnight"><Trash2 size={14} /></button>
        </div>
      )}
    </li>
  )
}

function subject(a: Activity) {
  if (a.deal_id) return <Link to={`/deals/${a.deal_id}`} className="font-semibold">{a.deal_name}</Link>
  return <Link to={`/contacts/${a.contact_id}`} className="font-semibold">{a.contact_name}</Link>
}
