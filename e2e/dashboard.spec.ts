import { expect, resetData, test } from "./fixtures"

test.beforeAll(resetData)
test.use({ viewport: { width: 1440, height: 900 } })

const rand = (cents: number) => "R" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

async function figures(page: import("@playwright/test").Page) {
  const response = await page.request.get("/api/dashboard")
  return response.json()
}

test("the tiles, groups and lists show what the data holds", async ({ page }) => {
  const d = await figures(page)
  await page.goto("/")
  const tile = (label: string) => page.getByText(label, { exact: true }).locator("xpath=ancestor::div[contains(@class,'rounded-2xl')][1]").first()

  await expect(tile("Open pipeline")).toContainText(rand(d.tiles.open_value_cents))
  await expect(tile("Open pipeline")).toContainText(`${d.tiles.open_count} open deals`)
  await expect(tile("Expected revenue")).toContainText(rand(d.tiles.expected_revenue_cents))
  await expect(tile("Deals won")).toContainText(String(d.tiles.deals_won))
  await expect(tile("Revenue won")).toContainText(rand(d.tiles.revenue_won_cents))
  await expect(tile("Overdue follow-ups")).toContainText(String(d.tiles.overdue_follow_ups))

  expect([d.follow_ups.overdue.length, d.follow_ups.today.length, d.follow_ups.next_14_days.length]).toEqual([4, 1, 7])
  await expect(page.getByRole("heading", { name: /^Overdue\s*4$/ })).toBeVisible()
  await expect(page.getByRole("heading", { name: /^Today\s*1$/ })).toBeVisible()
  await expect(page.getByRole("heading", { name: /^Next 14 days\s*7$/ })).toBeVisible()

  await expect(page.getByText(/^\d+% of New value reaches Won/)).toBeVisible()
  await expect(page.getByRole("img", { name: "Sales funnel" })).toBeVisible()
  await expect(page.getByRole("img", { name: "Revenue won by month for the last 12 months" })).toBeVisible()
  await expect(page.getByRole("img", { name: "Deals won by month for the last 12 months" })).toBeVisible()

  await expect(page.getByRole("heading", { name: "Needs attention" })).toBeVisible()
  await expect(page.getByText("Late", { exact: true })).toHaveCount(d.needs_attention.late.length)
})

test("marking a follow-up done removes it at once and updates the overdue count", async ({ page }) => {
  await page.goto("/")
  const first = page.getByRole("button", { name: /^Mark done:/ }).first()
  const label = (await first.getAttribute("aria-label"))!.replace("Mark done: ", "")
  await first.click()
  await expect(page.getByRole("heading", { name: /^Overdue\s*3$/ })).toBeVisible()
  const d = await figures(page)
  expect(d.tiles.overdue_follow_ups).toBe(3)
  expect(label.length).toBeGreaterThan(0)
})

test("a deal marked won and a new follow-up change the figures", async ({ page }) => {
  const before = await figures(page)
  await page.goto("/pipeline")
  const open = page.getByRole("region", { name: "Negotiation", exact: true }).locator("article a").first()
  const name = await open.innerText()
  await open.click()
  await page.getByRole("button", { name: "Edit", exact: true }).click()
  await page.getByLabel("Stage").selectOption("won")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText(/Moved from Negotiation to Won/)).toBeVisible()

  await page.goto("/")
  const after = await figures(page)
  expect(after.tiles.deals_won).toBe(before.tiles.deals_won + 1)
  expect(after.tiles.open_count).toBe(before.tiles.open_count - 1)
  await expect(page.getByText(`${after.tiles.open_count} open deals`)).toBeVisible()
  await expect(page.getByText("Moved from Negotiation to Won").first()).toBeVisible()
  expect(name.length).toBeGreaterThan(0)

  await page.getByRole("link", { name: "Contacts" }).click()
  await page.getByRole("link", { name: /Thandi Nkosi/ }).click()
  await page.getByRole("button", { name: "Log activity" }).click()
  await page.getByLabel("Description").fill("Chase the signed order")
  await page.getByLabel("Follow-up date").fill("2026-12-10")
  await page.getByRole("button", { name: "Save" }).click()
  await page.getByRole("link", { name: "Dashboard" }).click()
  await expect(page.getByText("Chase the signed order")).toBeVisible()
  const final = await figures(page)
  expect(final.tiles.overdue_follow_ups).toBe(after.tiles.overdue_follow_ups + 1)
})
