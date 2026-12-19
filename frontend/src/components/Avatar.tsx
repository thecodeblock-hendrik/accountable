import { cn } from "@/lib/cn"

/** Brand colors an avatar can take, with the text that reads on each. */
const COLORS = [
  "bg-sea text-midnight",
  "bg-marigold text-midnight",
  "bg-coral text-midnight",
  "bg-cerulean text-white",
  "bg-raspberry text-white",
]

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "?"
  const first = words[0][0]
  const last = words.length > 1 ? words[words.length - 1][0] : ""
  return (first + last).toUpperCase()
}

/** The same name always gets the same color. */
export function colorFor(name: string): string {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return COLORS[hash % COLORS.length]
}

export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden
      title={name}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className={cn("inline-grid flex-none place-items-center rounded-full font-bold", colorFor(name))}
    >
      {initials(name)}
    </span>
  )
}
