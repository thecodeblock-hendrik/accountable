import { format, parseISO } from "date-fns"

import { useDashboard } from "@/api/dashboard"
import { ErrorNote, PageSkeleton } from "@/components/Skeleton"
import { Funnel } from "@/components/Funnel"
import { KpiTile } from "@/components/KpiTile"
import { Money } from "@/components/Money"
import { Sparkline } from "@/components/Sparkline"
import { Panel } from "@/components/ui/Panel"
import { PanelTitle } from "@/components/ui/PanelTitle"
import { changePercent, overallPercentage } from "@/lib/funnel"
import { plural } from "@/lib/plural"

import { Page } from "./Page"
import { RevenueChart, WinsChart } from "./dashboard/Charts"
import { FollowUps } from "./dashboard/FollowUps"
import { NeedsAttention } from "./dashboard/NeedsAttention"
import { RecentActivity } from "./dashboard/RecentActivity"

function greeting(hour: number): string {
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"
}

export function Dashboard() {
  const { data, error } = useDashboard()
  if (error) return <Page title="Dashboard"><ErrorNote error={error} /></Page>
  if (!data) return <Page title="Dashboard"><PageSkeleton tiles={5} panels={2} /></Page>
  const { tiles, months } = data
  const last12 = months.slice(12)
  const due = data.follow_ups.today.length

  return (
    <Page
      title="Dashboard"
      subtitle={`${format(parseISO(data.today), "EEEE d MMMM yyyy")}. ${greeting(new Date().getHours())}, you have ${plural(due, "follow-up")} due today and ${tiles.overdue_follow_ups} overdue.`}
      aside={<span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium shadow-panel">Last 12 months</span>}
    >

      <div className="mb-3 grid grid-cols-5 gap-3">
        <KpiTile label="Open pipeline" figure={<Money cents={tiles.open_value_cents} />} sub={`${tiles.open_count} open deals`} />
        <KpiTile label="Expected revenue" figure={<Money cents={tiles.expected_revenue_cents} />} sub="Value times probability" />
        <KpiTile
          label="Deals won"
          figure={tiles.deals_won}
          change={changePercent(tiles.deals_won, tiles.previous_deals_won)}
          sub="vs prior year"
          trend={<Sparkline label="Deals won, last 12 months" values={last12.map((m) => m.deals_won)} color="#06D6A0" />}
        />
        <KpiTile
          label="Revenue won"
          figure={<Money cents={tiles.revenue_won_cents} />}
          change={changePercent(tiles.revenue_won_cents, tiles.previous_revenue_won_cents)}
          sub="vs prior year"
          trend={<Sparkline label="Revenue won, last 12 months" values={last12.map((m) => m.revenue_won_cents)} />}
        />
        <KpiTile label="Overdue follow-ups" figure={tiles.overdue_follow_ups} sub="Not yet marked done" alert={tiles.overdue_follow_ups > 0} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_372px] items-start gap-3">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Panel><PanelTitle title="Revenue won by month" note="Rands" /><RevenueChart months={last12} /></Panel>
            <Panel><PanelTitle title="Deals won by month" note="Number of deals" /><WinsChart months={last12} /></Panel>
          </div>
          <div className="grid grid-cols-2 items-start gap-3">
            <Panel><PanelTitle title="Sales funnel" note={<><b className="font-mono text-midnight">{overallPercentage(data.funnel)}%</b> of New value reaches Won</>} /><Funnel steps={data.funnel} /></Panel>
            <NeedsAttention data={data.needs_attention} />
          </div>
        </div>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
          <FollowUps groups={data.follow_ups} />
          <RecentActivity items={data.recent_activity} today={data.today} />
        </div>
      </div>
    </Page>
  )
}
