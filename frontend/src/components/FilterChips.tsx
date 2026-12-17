import { cn } from "@/lib/cn"

type Props<V extends string> = {
  options: { value: V; label: string; count?: number }[]
  value: V
  onChange: (value: V) => void
  label: string
}

/** A row of pill buttons, one of which is on. */
export function FilterChips<V extends string>({ options, value, onChange, label }: Props<V>) {
  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium shadow-panel",
            o.value === value ? "bg-midnight text-white" : "bg-white text-midnight",
          )}
        >
          {o.label}
          {o.count !== undefined && <i className="font-mono text-xs not-italic opacity-75">{o.count}</i>}
        </button>
      ))}
    </div>
  )
}
