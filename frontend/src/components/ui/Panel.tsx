import type { HTMLAttributes } from "react"

import { cn } from "@/lib/cn"

export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl bg-white p-[18px] shadow-panel", className)} {...props} />
}
