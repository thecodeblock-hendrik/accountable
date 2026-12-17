export type FunnelStage = { stage: string; count: number; value_cents: number }

/** The share of value that goes on from each stage to the next, in whole percent. The first has none. */
export function stepPercentages(funnel: FunnelStage[]): (number | null)[] {
  return funnel.map((f, i) => {
    const previous = funnel[i - 1]?.value_cents
    return i === 0 || !previous ? null : Math.round((f.value_cents / previous) * 100)
  })
}

/** The share of the first stage's value that reaches the last, in whole percent. */
export function overallPercentage(funnel: FunnelStage[]): number {
  const first = funnel[0]?.value_cents
  return first ? Math.round((funnel[funnel.length - 1].value_cents / first) * 100) : 0
}

/** The change against the period before, in whole percent. Null when there is nothing to compare with. */
export function changePercent(current: number, previous: number): number | null {
  return previous === 0 ? null : Math.round(((current - previous) / previous) * 100)
}
