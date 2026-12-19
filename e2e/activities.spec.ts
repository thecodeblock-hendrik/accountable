import { type Page } from "@playwright/test"

import { expect, resetData, test } from "./fixtures"

test.beforeAll(resetData)

async function addContact(page: Page, name: string, org: string) {
  await page.goto("/contacts")
  await page.getByRole("button", { name: "Add contact" }).click()
  await page.getByLabel("Name").fill(name)
  await page.getByLabel("Organization").selectOption({ label: org })
  await page.getByRole("button", { name: "Save" }).click()
  await page.getByRole("link", { name }).click()
  await expect(page.getByRole("heading", { name })).toBeVisible()
}

async function logActivity(page: Page, kind: string, text: string, followUp = "") {
  await page.getByRole("button", { name: "Log activity" }).click()
  await page.getByLabel("Type").selectOption(kind)
  await page.getByLabel("Description").fill(text)
  if (followUp) await page.getByLabel("Follow-up date").fill(followUp)
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText(text, { exact: true })).toBeVisible()
}

const entries = (page: Page) => page.locator("section ul li p.text-\\[13px\\]")

test("a contact without deals moves organization: earlier activities stay behind", async ({ page }) => {
  await addContact(page, "Move Me", "Sunbird Solar")
  await logActivity(page, "call", "First call", "2027-01-05")
  await expect(page.getByText("Follow-up 5 Jan")).toBeVisible()

  await page.getByRole("button", { name: "Edit", exact: true }).click()
  await page.getByLabel("Organization").selectOption({ label: "Table Bay Logistics" })
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByRole("link", { name: "Table Bay Logistics" })).toBeVisible()

  await logActivity(page, "note", "Second note")
  await expect(entries(page)).toHaveText(["Second note", "First call"])

  await page.getByRole("link", { name: "Table Bay Logistics" }).click()
  await expect(page.getByText("Second note")).toBeVisible()
  await expect(page.getByText("First call")).toHaveCount(0)

  await page.goto("/organizations")
  await page.getByRole("link", { name: "Sunbird Solar" }).click()
  await expect(page.getByText("First call")).toBeVisible()
  await expect(page.getByText("Second note")).toHaveCount(0)
})

test("a follow-up can be marked done and stays in the timeline, and activities can be edited and deleted", async ({ page }) => {
  await page.goto("/contacts")
  await page.getByRole("link", { name: "Move Me" }).click()
  await page.getByRole("button", { name: "Mark done" }).click()
  await expect(page.getByRole("button", { name: "Mark done" })).toHaveCount(0)
  await expect(page.getByText("Follow-up 5 Jan, done")).toBeVisible()

  await page.getByRole("button", { name: "Edit activity" }).last().click()
  await page.getByLabel("Description").fill("First call, edited")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText("First call, edited")).toBeVisible()

  await page.getByRole("button", { name: "Delete activity" }).last().click()
  await expect(page.getByText("First call, edited")).toHaveCount(0)
})

test("a deal moved to Won makes its contact a customer, and the changes show in the timelines", async ({ page }) => {
  await addContact(page, "Won Contact", "Sunbird Solar")
  await page.goto("/deals")
  await page.getByRole("button", { name: "Add deal" }).click()
  await page.getByLabel("Name").fill("Won Deal")
  await page.getByLabel("Organization").selectOption({ label: "Sunbird Solar" })
  await page.getByLabel("Main contact").selectOption({ label: "Won Contact" })
  await page.getByLabel("Value (Rand)").fill("5000")
  await page.getByLabel("Close date").fill("2027-03-01")
  await page.getByRole("button", { name: "Save" }).click()
  await page.getByRole("link", { name: "Won Deal" }).click()
  await logActivity(page, "email", "Sent the contract", "2027-01-10")

  await page.getByRole("button", { name: "Edit", exact: true }).click()
  await page.getByLabel("Stage").selectOption("won")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText("Moved from New to Won")).toBeVisible()
  await expect(entries(page).first()).toContainText("Moved from New to Won")

  await page.getByRole("link", { name: "Won Contact" }).click()
  await expect(page.getByText("Became a customer")).toBeVisible()
  await expect(page.getByText("Customer", { exact: true })).toBeVisible()
  await expect(page.getByText("Sent the contract")).toHaveCount(0)

  await page.getByRole("link", { name: "Sunbird Solar" }).click()
  await expect(page.getByText("Sent the contract")).toBeVisible()
  await expect(page.getByText("Moved from New to Won")).toBeVisible()
})
