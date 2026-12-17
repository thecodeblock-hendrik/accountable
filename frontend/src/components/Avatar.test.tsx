import { colorFor, initials } from "./Avatar"

test("initials use the first and last word", () => {
  expect(initials("Thandi Nkosi")).toBe("TN")
  expect(initials("Pieter van der Merwe")).toBe("PM")
  expect(initials("Cher")).toBe("C")
  expect(initials("  ")).toBe("?")
})

test("the same name always gets the same color", () => {
  expect(colorFor("Thandi Nkosi")).toBe(colorFor("Thandi Nkosi"))
  expect(colorFor("Thandi Nkosi")).toMatch(/^bg-/)
})
