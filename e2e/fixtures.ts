import { execSync } from "node:child_process"

import { expect, test as base } from "@playwright/test"

/** Reset the e2e database to the sample data. Call from test.beforeAll in each spec file. */
export function resetData() {
  execSync("npm run seed", {
    env: { ...process.env, ACCOUNTABLE_DB: "data/e2e.db", ACCOUNTABLE_TODAY: "2026-12-17" },
    stdio: "ignore",
  })
}

/** Every test fails on any browser console error or uncaught page error. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = []
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
    page.on("pageerror", (e) => errors.push(e.message))
    await use(page)
    expect(errors).toEqual([])
  },
})

export { expect }

/** Drag with explicit mouse steps, which dnd-kit needs. `at` picks the part of the target to drop on. */
export async function drag(page: import("@playwright/test").Page, source: import("@playwright/test").Locator, target: import("@playwright/test").Locator, at: "top" | "bottom" | "middle" = "middle") {
  const from = (await source.boundingBox())!
  const to = (await target.boundingBox())!
  const y = at === "top" ? to.y + 4 : at === "bottom" ? to.y + to.height - 4 : to.y + to.height / 2
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + from.height / 2 + 10, { steps: 5 })
  await page.mouse.move(to.x + to.width / 2, y, { steps: 25 })
  await page.mouse.up()
}
