import { Briefcase, Building2, ChevronDown, Plus, Users } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { ContactForm } from "@/pages/contacts/ContactForm"
import { DealForm } from "@/pages/deals/DealForm"
import { OrganizationForm } from "@/pages/organizations/OrganizationForm"

import { Button } from "./ui/Button"

type Kind = "organization" | "contact" | "deal"

/** The New button on every page (G9): organization, contact or deal, each opening its form. */
export function NewMenu() {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<Kind | null>(null)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [])

  const choose = (k: Kind) => { setKind(k); setOpen(false) }
  const item = "flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-medium hover:bg-page"

  return (
    <div ref={box} className="relative">
      <Button aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Plus size={16} aria-hidden />New<ChevronDown size={14} aria-hidden />
      </Button>
      {open && (
        <div role="menu" className="absolute right-0 top-[calc(100%+6px)] z-30 w-52 rounded-2xl bg-white p-1.5 shadow-lift">
          <button role="menuitem" className={item} onClick={() => choose("organization")}><Building2 size={16} aria-hidden />New organization</button>
          <button role="menuitem" className={item} onClick={() => choose("contact")}><Users size={16} aria-hidden />New contact</button>
          <button role="menuitem" className={item} onClick={() => choose("deal")}><Briefcase size={16} aria-hidden />New deal</button>
        </div>
      )}
      {kind === "organization" && <OrganizationForm organization={null} open onClose={() => setKind(null)} />}
      {kind === "contact" && <ContactForm contact={null} open onClose={() => setKind(null)} />}
      {kind === "deal" && <DealForm deal={null} open onClose={() => setKind(null)} />}
    </div>
  )
}
