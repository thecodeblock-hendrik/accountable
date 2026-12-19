import { ApiError, api } from "./client"

test("an unreachable server gives a plain message", async () => {
  vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")))
  await expect(api("/organizations")).rejects.toMatchObject({ status: 0, message: expect.stringContaining("Can't reach Accountable") })
})

test("the server's own message is passed on", async () => {
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: false, status: 409, json: () => Promise.resolve({ detail: "Acme still has 2 contacts. Remove them first." }) }))
  const error = (await api("/organizations/1", { method: "DELETE" }).catch((e) => e)) as ApiError
  expect(error).toBeInstanceOf(ApiError)
  expect(error.message).toBe("Acme still has 2 contacts. Remove them first.")
})

test("an unreadable error body falls back to a plain message", async () => {
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: false, status: 500, json: () => Promise.reject(new Error("no json")) }))
  await expect(api("/deals")).rejects.toThrow("Something went wrong. Try again.")
})
