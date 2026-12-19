import { differenceInCalendarDays, format, parseISO } from "date-fns"

/** "2026-12-19" -> "19 Dec 2026" */
export function formatDate(iso: string): string {
  return format(parseISO(iso), "d MMM yyyy")
}

/** "2026-12-19" -> "19 Dec" */
export function formatDay(iso: string): string {
  return format(parseISO(iso), "d MMM")
}

function days(n: number): string {
  return n === 1 ? "1 day" : `${n} days`
}

/**
 * A close date as the pipeline card shows it: "in 5 days" or "16 days late" for an open deal
 * that is late or closes within 30 days, otherwise the plain date (without the year in the current year).
 */
export function closeLabel(closeDate: string, stage: string, today: string): { text: string; late: boolean } {
  const open = stage !== "won" && stage !== "lost"
  const away = differenceInCalendarDays(parseISO(closeDate), parseISO(today))
  if (open && away < 0) return { text: `${days(-away)} late`, late: true }
  if (open && away === 0) return { text: "today", late: false }
  if (open && away <= 30) return { text: `in ${days(away)}`, late: false }
  const sameYear = closeDate.slice(0, 4) === today.slice(0, 4)
  return { text: sameYear ? formatDay(closeDate) : formatDate(closeDate), late: false }
}
