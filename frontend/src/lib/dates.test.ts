import { closeLabel, formatDate, formatDay } from "./dates"

const TODAY = "2026-12-17"

test("an open deal closing soon reads in days", () => {
  expect(closeLabel("2026-12-22", "proposal", TODAY)).toEqual({ text: "in 5 days", late: false })
  expect(closeLabel("2026-12-18", "new", TODAY).text).toBe("in 1 day")
  expect(closeLabel("2026-12-17", "new", TODAY).text).toBe("today")
  expect(closeLabel("2027-01-16", "new", TODAY).text).toBe("in 30 days")
})

test("a late open deal reads days late", () => {
  expect(closeLabel("2026-12-01", "negotiation", TODAY)).toEqual({ text: "16 days late", late: true })
  expect(closeLabel("2026-12-16", "negotiation", TODAY).text).toBe("1 day late")
})

test("beyond 30 days, and for Won and Lost, it is the plain date, with the year only when it is not this year", () => {
  expect(closeLabel("2027-01-17", "new", TODAY).text).toBe("17 Jan 2027")
  expect(closeLabel("2026-11-01", "won", TODAY)).toEqual({ text: "1 Nov", late: false })
  expect(closeLabel("2025-11-01", "won", TODAY).text).toBe("1 Nov 2025")
  expect(closeLabel("2026-11-01", "lost", TODAY).late).toBe(false)
})

test("formatting", () => {
  expect(formatDate("2026-12-19")).toBe("19 Dec 2026")
  expect(formatDay("2026-12-19")).toBe("19 Dec")
})
