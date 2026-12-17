import { centsToInput, formatRand, formatShort, parseRand } from "./money"

test("formatRand shows Rand with two decimals", () => {
  expect(formatRand(1250)).toBe("R12.50")
  expect(formatRand(4800000)).toBe("R48,000.00")
  expect(formatRand(0)).toBe("R0.00")
  expect(formatRand(5)).toBe("R0.05")
  expect(formatRand(99)).toBe("R0.99")
  expect(formatRand(90000000000)).toBe("R900,000,000.00")
})

test("formatShort has no symbol", () => {
  expect(formatShort(4800000)).toBe("48K")
  expect(formatShort(6250000)).toBe("62.5K")
  expect(formatShort(120000000)).toBe("1.2M")
  expect(formatShort(0)).toBe("0")
  expect(formatShort(95000)).toBe("950")
})

test("parseRand accepts up to two decimals only", () => {
  expect(parseRand("48000")).toBe(4800000)
  expect(parseRand("12.5")).toBe(1250)
  expect(parseRand("R1,200.05")).toBe(120005)
  expect(parseRand("12.505")).toBeNull()
  expect(parseRand("abc")).toBeNull()
  expect(parseRand("-5")).toBeNull()
})

test("centsToInput fills a form field", () => {
  expect(centsToInput(4800050)).toBe("48000.50")
  expect(centsToInput(5)).toBe("0.05")
})
