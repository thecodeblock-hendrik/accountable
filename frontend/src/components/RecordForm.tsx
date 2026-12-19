import type { FormEventHandler, ReactNode } from "react"

import { Button } from "./ui/Button"
import { Modal } from "./ui/Modal"

type Props = {
  title: string
  open: boolean
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  saving: boolean
  error?: string
  children: ReactNode
}

/** The side panel around every add and edit form. Fields go inside as children. */
export function RecordForm({ title, open, onClose, onSubmit, saving, error, children }: Props) {
  return (
    <Modal side open={open} onClose={onClose} title={title}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {children}
        {error && <p role="alert" className="rounded-[10px] bg-tint-rasp px-3 py-2 text-[13px] font-medium text-ink-rasp">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving" : "Save"}</Button>
        </div>
      </form>
    </Modal>
  )
}
