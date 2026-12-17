import type { ReactNode } from "react"

/** A page with its title. The five section pages are empty until their step. */
export function Page({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section>
      <h1 className="mb-3.5">{title}</h1>
      {children}
    </section>
  )
}
