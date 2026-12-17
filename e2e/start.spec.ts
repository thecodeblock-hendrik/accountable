import { expect, resetData, test } from "./fixtures"

test.beforeAll(resetData)

test("lands on the dashboard and reaches every section, using nothing outside localhost", async ({ page }) => {
  const external: string[] = []
  page.on("request", (r) => {
    const url = new URL(r.url())
    if (!["127.0.0.1", "localhost"].includes(url.hostname) && url.protocol.startsWith("http")) external.push(r.url())
  })
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
  for (const name of ["Organizations", "Contacts", "Deals", "Pipeline"]) {
    await page.getByRole("link", { name, exact: true }).click()
    await expect(page.getByRole("heading", { name })).toBeVisible()
  }
  expect(external).toEqual([])
})
