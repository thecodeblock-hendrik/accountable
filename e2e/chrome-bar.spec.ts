import { expect, resetData, test } from "./fixtures"

test.beforeAll(resetData)
test.use({ viewport: { width: 1440, height: 900 } })

const count = (page: import("@playwright/test").Page, section: string) =>
  page.getByRole("link", { name: section, exact: true }).locator("span").last()

test("Ctrl K focuses the search, which finds records by name and opens one", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
  await page.keyboard.press("Control+k")
  await expect(page.getByLabel("Search")).toBeFocused()
  await page.keyboard.type("sunbird")
  await expect(page.getByRole("group", { name: "Organizations" })).toBeVisible()
  await expect(page.getByRole("group", { name: "Contacts" })).toHaveCount(0)
  await expect(page.getByRole("group", { name: "Deals" })).toHaveCount(0)
  await page.keyboard.press("Enter")
  await expect(page.getByRole("heading", { name: "Sunbird Solar" })).toBeVisible()

  await page.getByLabel("Search").fill("reporting platform")
  await expect(page.getByRole("group", { name: "Deals" })).toBeVisible()
  await expect(page.getByRole("group", { name: "Organizations" })).toHaveCount(0)

  await page.getByLabel("Search").fill("zzzz nothing")
  await expect(page.getByText(/Nothing matches/)).toBeVisible()
})

test("the New menu is on every page and opens each form", async ({ page }) => {
  for (const path of ["/", "/organizations", "/contacts", "/deals", "/pipeline", "/organizations/1"]) {
    await page.goto(path)
    await page.getByRole("button", { name: "New", exact: true }).click()
    await expect(page.getByRole("menuitem")).toHaveText(["New organization", "New contact", "New deal"])
    await page.keyboard.press("Escape")
    await page.mouse.click(5, 5)
  }
  await page.goto("/")
  for (const [item, title] of [["New organization", "Add organization"], ["New contact", "Add contact"], ["New deal", "Add deal"]]) {
    await page.getByRole("button", { name: "New", exact: true }).click()
    await page.getByRole("menuitem", { name: item }).click()
    await expect(page.getByRole("dialog", { name: title })).toBeVisible()
    await page.getByRole("button", { name: "Cancel" }).click()
  }
})

test("the sidebar counts follow adding and deleting, and the overdue badge shows", async ({ page }) => {
  await page.goto("/")
  await expect(count(page, "Organizations")).toHaveText("15")
  await expect(count(page, "Contacts")).toHaveText("40")
  await expect(count(page, "Deals")).toHaveText("45")
  await expect(count(page, "Pipeline")).toHaveText("24")
  await expect(count(page, "Dashboard")).toHaveText("4")

  await page.getByRole("button", { name: "New", exact: true }).click()
  await page.getByRole("menuitem", { name: "New organization" }).click()
  await page.getByLabel("Name").fill("Counted Co")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(count(page, "Organizations")).toHaveText("16")

  await page.goto("/organizations")
  await page.getByRole("row", { name: /Counted Co/ }).getByRole("button", { name: "Delete" }).click()
  await page.getByRole("button", { name: "Delete organization" }).click()
  await expect(count(page, "Organizations")).toHaveText("15")

  await page.goto("/")
  await page.getByRole("button", { name: /^Mark done:/ }).first().click()
  await expect(count(page, "Dashboard")).toHaveText("3")
})
