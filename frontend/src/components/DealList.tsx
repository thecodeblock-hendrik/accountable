import { Link } from "react-router"

import type { Deal } from "@/api/types"

import { Money } from "./Money"
import { EmptyLine } from "./Section"
import { LateTag, StageTag } from "./Tags"

/** A short list of deals, for the organization and contact pages. */
export function DealList({ deals }: { deals: Deal[] | undefined }) {
  if (deals?.length === 0) return <EmptyLine>No deals yet.</EmptyLine>
  return (
    <ul className="grid gap-1">
      {deals?.map((d) => (
        <li key={d.id} className="flex items-center gap-3 rounded-[10px] px-2 py-1.5 hover:bg-page">
          <Link to={`/deals/${d.id}`} className="font-semibold">{d.name}</Link>
          <StageTag stage={d.stage} />
          {d.is_late && <LateTag />}
          <span className="ml-auto"><Money cents={d.value_cents} /></span>
        </li>
      ))}
    </ul>
  )
}
