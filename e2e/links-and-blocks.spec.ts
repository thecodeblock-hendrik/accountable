import { expect, resetData, test } from "./fixtures"

test.beforeAll(resetData)

test("record pages show the records they link to", async ({ page }) => {
  await page.goto("/organizations")
  await page.getByRole("link", { name: "Sunbird Solar" }).click()
  await expect(page.getByRole("heading", { name: /^Contacts \(\d+\)/ })).toBeVisible()
  await expect(page.getByRole("heading", { name: /^Deals \(\d+\)/ })).toBeVisible()
  await page.getByRole("main").locator("ul").first().getByRole("link").first().click()
  await expect(page.getByRole("heading", { name: /^Deals \(/ })).toBeVisible()
  await expect(page.getByRole("link", { name: "Sunbird Solar", exact: true })).toBeVisible()
})

test("an organization with contacts or deals can't be deleted, and says why", async ({ page }) => {
  await page.goto("/organizations")
  await page.getByRole("row", { name: /Sunbird Solar/ }).getByRole("button", { name: "Delete" }).click()
  await expect(page.getByRole("dialog")).toContainText(/Sunbird Solar still has \d+ contacts? and \d+ deals?\. Remove them first\./)
  await expect(page.getByRole("button", { name: "Delete organization" })).toHaveCount(0)
})

test("a contact with deals can't be deleted, and says why", async ({ page }) => {
  await page.goto("/deals")
  const contact = await page.locator("tbody tr").first().getByRole("link").nth(2).innerText()
  await page.goto("/contacts")
  await page.getByLabel("Search contacts").fill(contact)
  await page.getByRole("row", { name: new RegExp(contact) }).getByRole("button", { name: "Delete" }).click()
  await expect(page.getByRole("dialog")).toContainText(/still has \d+ deals?/)
  await expect(page.getByRole("button", { name: "Delete contact" })).toHaveCount(0)
})
