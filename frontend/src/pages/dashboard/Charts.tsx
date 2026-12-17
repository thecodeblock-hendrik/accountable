import { format, parseISO } from "date-fns"
import { Area, Bar, BarChart, CartesianGrid, ComposedChart, LabelList, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import type { Dashboard } from "@/api/types"
import { formatRand, formatShort } from "@/lib/money"

type Months = Dashboard["months"]

const GRID = "#E3EAEC"
const AXIS = { fontSize: 11, fill: "rgba(7,59,76,0.65)" }
const BLUE = "#118AB2"
const GREEN = "#06D6A0"

const short = (month: string) => format(parseISO(`${month}-01`), "MMM")
const long = (month: string) => format(parseISO(`${month}-01`), "MMMM yyyy")

/** Month labels, with the current month in bold. */
function MonthTick({ x, y, payload, last }: { x?: number; y?: number; payload?: { value: string }; last: string }) {
  const bold = payload?.value === last
  return (
    <text x={x} y={(y ?? 0) + 14} textAnchor="middle" style={{ ...AXIS, fontWeight: bold ? 700 : 400, fill: bold ? "#073B4C" : AXIS.fill }}>
      {short(payload!.value)}
    </text>
  )
}

function Tip({ active, payload, format: fmt }: { active?: boolean; payload?: { payload: Months[number] }[]; format: (m: Months[number]) => string }) {
  if (!active || !payload?.length) return null
  const m = payload[0].payload
  return (
    <div className="rounded-[10px] bg-midnight px-3 py-2 text-xs text-white shadow-lift">
      <div className="opacity-75">{long(m.month)}</div>
      <b className="font-mono">{fmt(m)}</b>
    </div>
  )
}

/** Revenue won by month, with a dashed line at the 12-month average (D2). */
export function RevenueChart({ months }: { months: Months }) {
  const average = months.reduce((n, m) => n + m.revenue_won_cents, 0) / months.length
  const last = months[months.length - 1].month
  return (
    <div role="img" aria-label="Revenue won by month for the last 12 months" className="h-[230px]">
      <ResponsiveContainer>
        <ComposedChart data={months} margin={{ top: 16, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={<MonthTick last={last} />} interval={0} />
          <YAxis
            width={52}
            tickLine={false}
            axisLine={false}
            tick={AXIS}
            tickFormatter={(v: number) => formatShort(v)}
            label={{ value: "Rands", angle: -90, position: "insideLeft", style: { ...AXIS, textAnchor: "middle" } }}
          />
          <Tooltip content={<Tip format={(m) => formatRand(m.revenue_won_cents)} />} cursor={{ stroke: BLUE, strokeDasharray: "3 3" }} />
          <ReferenceLine y={average} stroke="rgba(7,59,76,0.45)" strokeDasharray="5 4" label={{ value: `Average ${formatShort(average)}`, position: "insideTopLeft", style: AXIS }} />
          <Area dataKey="revenue_won_cents" type="monotone" stroke="none" fill={BLUE} fillOpacity={0.12} isAnimationActive={false} />
          <Line dataKey="revenue_won_cents" type="monotone" stroke={BLUE} strokeWidth={2} dot={{ r: 4, fill: BLUE, stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 6 }} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Deals won by month, with the count above each bar (D3). Zero months show 0. */
export function WinsChart({ months }: { months: Months }) {
  const last = months[months.length - 1].month
  return (
    <div role="img" aria-label="Deals won by month for the last 12 months" className="h-[230px]">
      <ResponsiveContainer>
        <BarChart data={months} margin={{ top: 20, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={<MonthTick last={last} />} interval={0} />
          <YAxis width={28} tickLine={false} axisLine={false} tick={AXIS} allowDecimals={false} />
          <Tooltip content={<Tip format={(m) => `${m.deals_won} ${m.deals_won === 1 ? "deal" : "deals"} won`} />} cursor={{ fill: "rgba(7,59,76,0.05)" }} />
          <Bar dataKey="deals_won" fill={GREEN} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false}>
            <LabelList dataKey="deals_won" position="top" style={{ ...AXIS, fontFamily: "JetBrains Mono", fontWeight: 600, fill: "#073B4C" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
