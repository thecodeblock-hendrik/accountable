import { resetData, test } from "./fixtures"

/** Screenshots at 1440 wide, to compare by eye with Mockup A. Not a pass or fail check. */
const SCREENS = ["/", "/organizations", "/contacts", "/deals", "/pipeline", "/organizations/1", "/contacts/1", "/deals/1"]

test.beforeAll(resetData)
test.use({ viewport: { width: 1440, height: 900 } })

for (const path of SCREENS) {
  test(`screenshot ${path}`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState("networkidle")
    await page.screenshot({ path: `test-results/look${path === "/" ? "-dashboard" : path.replace(/\//g, "-")}.png`, fullPage: true })
  })
}
