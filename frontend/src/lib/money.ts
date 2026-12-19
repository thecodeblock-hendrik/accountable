/** Money is integer cents everywhere. These turn it into text and back. */

function withCommas(whole: number): string {
  return String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
}

/** 4800000 -> "R48,000.00" */
export function formatRand(cents: number): string {
  const whole = Math.trunc(cents / 100)
  const rest = String(Math.abs(cents) % 100).padStart(2, "0")
  return `R${withCommas(whole)}.${rest}`
}

function trim(n: number): string {
  return n.toFixed(1).replace(/\.0$/, "")
}

/** 4800000 -> "48K", 6250000 -> "62.5K", 120000000 -> "1.2M". No currency symbol. */
export function formatShort(cents: number): string {
  const rand = cents / 100
  if (rand >= 1_000_000) return `${trim(rand / 1_000_000)}M`
  if (rand >= 1_000) return `${trim(rand / 1_000)}K`
  return String(Math.round(rand))
}

/** "48000.50" -> 4800050. Returns null unless it is a number with at most two decimals. */
export function parseRand(text: string): number | null {
  const match = /^\s*R?\s*(\d+)(?:\.(\d{1,2}))?\s*$/.exec(text.replace(/,/g, ""))
  if (!match) return null
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"))
}

/** 4800050 -> "48000.50", for filling a form field. */
export function centsToInput(cents: number): string {
  return `${Math.trunc(cents / 100)}.${String(cents % 100).padStart(2, "0")}`
}
