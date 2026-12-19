import { formatRand, formatShort } from "@/lib/money"

/** Money from integer cents, in the mono font. `short` drops the symbol: 48K. */
export function Money({ cents, short }: { cents: number; short?: boolean }) {
  return <span className="font-mono tabular-nums">{short ? formatShort(cents) : formatRand(cents)}</span>
}
