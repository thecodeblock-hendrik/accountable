import { Search } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"

import { type SearchHit, type SearchResults, useSearch } from "@/api/chrome"
import { useDebounced } from "@/lib/useDebounced"

const GROUPS: { key: keyof SearchResults; title: string; path: string }[] = [
  { key: "organizations", title: "Organizations", path: "/organizations" },
  { key: "contacts", title: "Contacts", path: "/contacts" },
  { key: "deals", title: "Deals", path: "/deals" },
]

const isMac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform)

/** The search bar at the top of every page (G8). Ctrl K, or Cmd K on a Mac, focuses it. */
export function GlobalSearch() {
  const [text, setText] = useState("")
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const navigate = useNavigate()
  const { data } = useSearch(useDebounced(text))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        input.current?.focus()
        input.current?.select()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const results = text.trim() ? data : undefined
  const flat = GROUPS.flatMap((g) => (results?.[g.key] ?? []).map((hit) => ({ hit, path: g.path })))

  function go(hit: SearchHit, path: string) {
    navigate(`${path}/${hit.id}`)
    setText("")
    setOpen(false)
    input.current?.blur()
  }

  return (
    <div className="relative max-w-[560px] flex-1">
      <div className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-muted shadow-panel">
        <Search size={16} aria-hidden />
        <input
          ref={input}
          role="combobox"
          aria-expanded={open && flat.length > 0}
          aria-label="Search"
          placeholder="Search organizations, contacts and deals"
          value={text}
          onChange={(e) => { setText(e.target.value); setOpen(true) }}
          onFocus={() => { clearTimeout(closing.current); setOpen(true) }}
          onBlur={() => { closing.current = setTimeout(() => setOpen(false), 120) }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && flat[0]) go(flat[0].hit, flat[0].path)
            if (e.key === "Escape") { setOpen(false); input.current?.blur() }
          }}
          className="flex-1 bg-transparent text-midnight outline-none placeholder:text-muted"
        />
        <kbd className="rounded-md bg-page px-[7px] py-0.5 font-mono text-[11px] font-medium text-midnight">{isMac ? "Cmd K" : "Ctrl K"}</kbd>
      </div>
      {open && text.trim() !== "" && results && (
        <div role="listbox" className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-2xl bg-white p-2 shadow-lift">
          {flat.length === 0 && <p className="px-3 py-3 text-muted">Nothing matches "{text.trim()}".</p>}
          {GROUPS.map((g) =>
            results[g.key].length === 0 ? null : (
              <div key={g.key} role="group" aria-label={g.title}>
                <h3 className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{g.title}</h3>
                {results[g.key].map((hit) => (
                  <button
                    key={hit.id}
                    role="option"
                    aria-selected={false}
                    onMouseDown={(e) => { e.preventDefault(); go(hit, g.path) }}
                    className="flex w-full items-baseline gap-2 rounded-[10px] px-3 py-2 text-left hover:bg-page"
                  >
                    <span className="font-semibold">{hit.name}</span>
                    <span className="truncate text-xs text-muted">{hit.detail}</span>
                  </button>
                ))}
              </div>
            ),
          )}
        </div>
      )}
    </div>
  )
}
