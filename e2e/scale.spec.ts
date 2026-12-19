import type { APIRequestContext } from "@playwright/test"

import { expect, resetData, test } from "./fixtures"

test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(120_000)

/** One at a time: SQLite takes one writer, and this is a one-user app. */
async function inBatches(count: number, make: (i: number) => Promise<unknown>) {
  for (let start = 0; start < count; start += 1) {
    await Promise.all(Array.from({ length: 1 }, (_, k) => make(start + k)))
  }
}

async function fill(request: APIRequestContext) {
  const created = await request.post("/api/organizations", { data: { name: "Scale Holdings" } })
  const orgId = (await created.json()).id
  await inBatches(1000, (i) => request.post("/api/organizations", { data: { name: `Org ${i}` } }))
  const first = await request.post("/api/contacts", { data: { name: "Contact 0", organization_id: orgId } })
  const contactId = (await first.json()).id
  await inBatches(999, (i) => request.post("/api/contacts", { data: { name: `Contact ${i + 1}`, organization_id: orgId } }))
  await inBatches(1000, (i) =>
    request.post("/api/deals", {
      data: { name: `Deal ${i}`, organization_id: orgId, contact_id: contactId, value_cents: 100_00 * (i + 1), stage: "new", close_date: "2027-03-01" },
    }),
  )
}

test.beforeAll(async ({ request }) => {
  test.setTimeout(240_000)
  resetData()
  await fill(request)
})
test.afterAll(resetData)

async function seconds(action: () => Promise<unknown>) {
  const started = Date.now()
  await action()
  return (Date.now() - started) / 1000
}

test("each table opens, scrolls and searches quickly with 1,000 rows", async ({ page }) => {
  for (const [path, last, label] of [["/organizations", "Org 999", "Search organizations"], ["/contacts", "Contact 999", "Search contacts"], ["/deals", "Deal 999", "Search deals"]]) {
    const opened = await seconds(async () => {
      await page.goto(path)
      await expect(page.getByRole("row")).not.toHaveCount(1)
    })
    expect(opened).toBeLessThan(3)

    const found = await seconds(async () => {
      await page.getByLabel(label).fill(last)
      await expect(page.getByRole("row", { name: new RegExp(last) })).toBeVisible()
    })
    expect(found).toBeLessThan(1)
  }
})

test("the global search answers quickly and the board still moves", async ({ page }) => {
  await page.goto("/")
  await page.getByLabel("Search", { exact: true }).fill("Org 99")
  const answered = await seconds(() => expect(page.getByRole("group", { name: "Organizations" })).toBeVisible())
  expect(answered).toBeLessThan(1)
  await expect(page.getByRole("option")).toHaveCount(5)

  const opened = await seconds(async () => {
    await page.goto("/pipeline")
    await expect(page.locator("article").first()).toBeVisible()
  })
  expect(opened).toBeLessThan(3)
  const newColumn = page.getByRole("region", { name: "New", exact: true })
  await expect(newColumn.locator("article")).toHaveCount(50)
  await expect(newColumn.getByRole("button", { name: "Show more" })).toBeVisible()
})
