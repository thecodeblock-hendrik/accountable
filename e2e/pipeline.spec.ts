import { drag, expect, resetData, test } from "./fixtures"

test.beforeAll(resetData)
test.use({ viewport: { width: 1440, height: 900 } })

const column = (page: import("@playwright/test").Page, name: string) => page.getByRole("region", { name, exact: true })
const names = (page: import("@playwright/test").Page, name: string) => column(page, name).locator("article a")

test("a card dragged to another column changes stage and probability, and totals move at once", async ({ page }) => {
  await page.goto("/pipeline")
  const summary = page.getByText("Open deals").locator("..")
  await expect(summary).toContainText("24")

  const card = column(page, "New").locator("article").first()
  const name = (await card.locator("a").innerText()).trim()
  const href = await card.locator("a").getAttribute("href")
  await drag(page, card, column(page, "Qualified").locator("article").first(), "top")

  await expect(names(page, "Qualified").first()).toHaveText(name)
  await expect(column(page, "New")).toContainText("5")
  await page.reload()
  await expect(names(page, "Qualified").first()).toHaveText(name)

  await page.goto(href!)
  await expect(page.getByRole("heading", { name })).toBeVisible()
  await expect(page.getByText("Qualified").first()).toBeVisible()
  await expect(page.getByText("25%").first()).toBeVisible()
})

test("a card can be dropped higher or lower in its own column and stays there", async ({ page }) => {
  await page.goto("/pipeline")
  await page.locator("article").first().waitFor()
  const before = await names(page, "Proposal").allInnerTexts()
  await drag(page, column(page, "Proposal").locator("article").nth(2), column(page, "Proposal").locator("article").first(), "top")
  const up = [before[2], before[0], before[1], ...before.slice(3)]
  await expect(names(page, "Proposal")).toHaveText(up)

  await page.reload()
  await expect(names(page, "Proposal")).toHaveText(up)

  await drag(page, column(page, "Proposal").locator("article").first(), column(page, "Proposal").locator("article").nth(1), "bottom")
  const down = [up[1], up[0], ...up.slice(2)]
  await expect(names(page, "Proposal")).toHaveText(down)
  await page.reload()
  await expect(names(page, "Proposal")).toHaveText(down)
})

test("a deal dropped on Won changes the board totals", async ({ page }) => {
  await page.goto("/pipeline")
  const open = page.getByText("Open deals").locator("..").locator("b")
  await expect(open).toHaveText("24")
  await drag(page, column(page, "Negotiation").locator("article").first(), column(page, "Won").locator("article").first(), "top")
  await expect(open).toHaveText("23")
})

test("a deal added in a column starts at that stage, and late deals stand out", async ({ page }) => {
  await page.goto("/pipeline")
  await expect(page.getByText("Late", { exact: true }).first()).toBeVisible()
  await column(page, "Proposal").getByRole("button", { name: "Add deal", exact: true }).click()
  await expect(page.getByLabel("Stage")).toHaveValue("proposal")
  await page.getByLabel("Name").fill("Board Added Deal")
  await page.getByLabel("Organization").selectOption({ label: "Sunbird Solar" })
  await page.getByLabel("Main contact").selectOption({ index: 1 })
  await page.getByLabel("Value (Rand)").fill("10000")
  await page.getByLabel("Close date").fill("2027-05-01")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(names(page, "Proposal").last()).toHaveText("Board Added Deal")
  await expect(column(page, "Proposal").locator("article").last()).toContainText("50%")
})

test("the search and the chips narrow the cards but not the totals", async ({ page }) => {
  await page.goto("/pipeline")
  const open = page.getByText("Open deals").locator("..").locator("b")
  const total = await open.innerText()
  const chipCount = Number((await page.getByRole("button", { name: /^Late/ }).innerText()).replace(/\D/g, ""))
  await page.getByRole("button", { name: /^Late/ }).click()
  await expect(page.locator("article")).toHaveCount(chipCount)
  await expect(open).toHaveText(total)
  await page.getByRole("button", { name: /^All deals/ }).click()
  await page.getByLabel("Search deals").fill("sunbird")
  const count = await page.locator("article").count()
  expect(count).toBeGreaterThan(0)
  expect(count).toBeLessThan(10)
})

test("a card lands where it is dropped after the page scrolls during the drag", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 700 })
  await page.goto("/pipeline")
  await page.locator("article").first().waitFor()
  const rows = column(page, "Qualified").locator("[data-card-id]")
  const first = (await rows.first().boundingBox())!
  const card = column(page, "New").locator("[data-card-id]").first()
  const id = (await card.getAttribute("data-card-id"))!
  const from = (await card.boundingBox())!
  const to = (await column(page, "Qualified").boundingBox())!
  const x = to.x + to.width / 2

  await page.mouse.move(from.x + 40, from.y + 20)
  await page.mouse.down()
  await page.mouse.move(x, from.y + 40, { steps: 15 })
  await page.mouse.wheel(0, 300)
  await page.waitForFunction(() => window.scrollY > 0)
  const scrolled = await page.evaluate(() => window.scrollY)
  // Just below the first card's middle where it is now, but above where that middle was.
  await page.mouse.move(x, first.y + first.height / 2 - scrolled / 2, { steps: 10 })
  await page.mouse.up()

  await expect(rows.nth(1)).toHaveAttribute("data-card-id", id)
})
