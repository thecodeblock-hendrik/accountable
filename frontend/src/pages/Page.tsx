import type { ReactNode } from "react"

type Props = { title: string; subtitle?: ReactNode; aside?: ReactNode; children?: ReactNode }

/** A page with its title, an optional line under it and an optional label at the right. */
export function Page({ title, subtitle, aside, children }: Props) {
  return (
    <section>
      <header className="mb-3.5 flex items-start justify-between gap-4">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="mt-0.5 text-muted">{subtitle}</p>}
        </div>
        {aside}
      </header>
      {children}
    </section>
  )
}
