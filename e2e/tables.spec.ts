import { spawn } from "node:child_process"

import { expect, resetData, test } from "./fixtures"

test.beforeAll(resetData)

test("organizations: add, search, sort, edit, delete, reload", async ({ page }) => {
  await page.goto("/organizations")
  const names = page.locator("tbody tr td:first-child")

  await page.getByRole("button", { name: "Add organization" }).click()
  await page.getByLabel("Name").fill("Zulu Test Co")
  await page.getByLabel("Industry").fill("Testing")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByRole("link", { name: "Zulu Test Co" })).toBeVisible()

  await page.reload()
  await expect(page.getByRole("link", { name: "Zulu Test Co" })).toBeVisible()

  await page.getByLabel("Search organizations").fill("testing")
  await expect(names).toHaveText(["Zulu Test Co"])
  await page.getByLabel("Search organizations").fill("")

  await page.getByRole("button", { name: "Name" }).click()
  await expect(names.first()).toHaveText("Zulu Test Co")
  await page.getByRole("button", { name: "Name" }).click()
  await expect(names.first()).toHaveText("Baobab Education Trust")

  await page.getByRole("row", { name: /Zulu Test Co/ }).getByRole("button", { name: "Edit" }).click()
  await page.getByLabel("Name").fill("Zulu Renamed")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByRole("link", { name: "Zulu Renamed" })).toBeVisible()

  await page.getByRole("row", { name: /Zulu Renamed/ }).getByRole("button", { name: "Delete" }).click()
  await expect(page.getByText("Zulu Renamed will be deleted.")).toBeVisible()
  await page.getByRole("button", { name: "Delete organization" }).click()
  await expect(page.getByRole("link", { name: "Zulu Renamed" })).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole("link", { name: "Zulu Renamed" })).toHaveCount(0)
})

test("organization page shows its details", async ({ page }) => {
  await page.goto("/organizations")
  await page.getByRole("link", { name: "Sunbird Solar" }).click()
  await expect(page.getByRole("heading", { name: "Sunbird Solar" })).toBeVisible()
  await expect(page.getByText("Energy")).toBeVisible()
})

test("contacts: add, search, filter, sort, edit, delete, reload", async ({ page }) => {
  await page.goto("/contacts")
  const names = page.locator("tbody tr td:first-child a")

  await page.getByRole("button", { name: "Add contact" }).click()
  await page.getByLabel("Name").fill("Zed Newcomer")
  await page.getByLabel("Organization").selectOption({ label: "Sunbird Solar" })
  await page.getByLabel("Job title").fill("Buyer")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByRole("link", { name: "Zed Newcomer" })).toBeVisible()

  await page.reload()
  await page.getByLabel("Search contacts").fill("buyer")
  await expect(names).toHaveCount(1)
  await expect(names).toContainText("Zed Newcomer")

  await page.getByRole("button", { name: "Customer" }).click()
  await expect(page.getByText("No contacts match")).toBeVisible()
  await page.getByRole("button", { name: "Lead" }).click()
  await expect(names).toHaveCount(1)
  await expect(names).toContainText("Zed Newcomer")
  await page.getByRole("button", { name: "All" }).click()
  await page.getByLabel("Search contacts").fill("")

  await page.getByRole("button", { name: "Name" }).click()
  await expect(names.first()).toContainText("Zed Newcomer")

  await page.getByRole("row", { name: /Zed Newcomer/ }).getByRole("button", { name: "Edit" }).click()
  await page.getByRole("dialog").getByLabel("Status").selectOption("qualified")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByRole("row", { name: /Zed Newcomer/ })).toContainText("Qualified")

  await page.getByRole("row", { name: /Zed Newcomer/ }).getByRole("button", { name: "Delete" }).click()
  await page.getByRole("button", { name: "Delete contact" }).click()
  await page.reload()
  await expect(page.getByRole("link", { name: "Zed Newcomer" })).toHaveCount(0)
})

test("contacts: the organization is required", async ({ page }) => {
  await page.goto("/contacts")
  await page.getByRole("button", { name: "Add contact" }).click()
  await page.getByLabel("Name").fill("No Org")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText("Choose an organization").last()).toBeVisible()
})

test("deals: add, search, sort, edit, delete, reload", async ({ page }) => {
  await page.goto("/deals")
  const names = page.locator("tbody tr td:first-child")

  await page.getByRole("button", { name: "Add deal" }).click()
  await page.getByLabel("Name").fill("Zulu Test Deal")
  await page.getByLabel("Organization").selectOption({ label: "Sunbird Solar" })
  await page.getByLabel("Main contact").selectOption({ index: 1 })
  await page.getByLabel("Value (Rand)").fill("12345.50")
  await page.getByLabel("Close date").fill("2027-03-01")
  await page.getByRole("button", { name: "Save" }).click()
  const row = page.getByRole("row", { name: /Zulu Test Deal/ })
  await expect(row).toContainText("R12,345.50")
  await expect(row).toContainText("10%")
  await expect(row).toContainText("R1,234.55")

  await page.reload()
  await page.getByLabel("Search deals").fill("zulu test")
  await expect(names).toHaveCount(1)
  await page.getByLabel("Search deals").fill("")

  await page.getByRole("button", { name: "Deal", exact: true }).click()
  await page.getByRole("button", { name: "Deal", exact: true }).click()
  await expect(names.first()).toContainText("Zulu Test Deal")

  await row.getByRole("button", { name: "Edit" }).click()
  await page.getByLabel("Stage").selectOption("negotiation")
  await expect(page.getByLabel("Probability (%)")).toHaveValue("75")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(row).toContainText("Negotiation")
  await expect(row).toContainText("75%")

  await row.getByRole("button", { name: "Delete" }).click()
  await page.getByRole("button", { name: "Delete deal" }).click()
  await page.reload()
  await expect(page.getByRole("link", { name: "Zulu Test Deal" })).toHaveCount(0)
})

test("deals: a late open deal stands out", async ({ page }) => {
  await page.goto("/deals")
  await expect(page.getByText("Late", { exact: true }).first()).toBeVisible()
})

test("a change survives a server restart, and the reset command brings back the sample data", async ({ page, request }) => {
  await page.goto("/organizations")
  await page.getByRole("button", { name: "Add organization" }).click()
  await page.getByLabel("Name").fill("Survives Restart Ltd")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByRole("link", { name: "Survives Restart Ltd" })).toBeVisible()

  const server = spawn("uv", ["run", "uvicorn", "app.main:app", "--app-dir", "backend", "--port", "8101"], {
    env: { ...process.env, ACCOUNTABLE_DB: "data/e2e.db", ACCOUNTABLE_TODAY: "2026-12-17" },
    stdio: "ignore",
  })
  try {
    await expect(async () => {
      const response = await request.get("http://127.0.0.1:8101/api/organizations")
      expect((await response.json()).map((o: { name: string }) => o.name)).toContain("Survives Restart Ltd")
    }).toPass({ timeout: 20_000 })
  } finally {
    server.kill()
  }

  resetData()
  await page.reload()
  await expect(page.getByRole("link", { name: "Survives Restart Ltd" })).toHaveCount(0)
  await expect(page.getByRole("link", { name: "Sunbird Solar" })).toBeVisible()
})
