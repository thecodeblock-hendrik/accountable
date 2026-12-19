import { useState } from "react"

import { type RecordKind, useDeletionImpact } from "@/api/deletion"

import { Button } from "./ui/Button"
import { Modal } from "./ui/Modal"

type Props = {
  kind: RecordKind
  record: { id: number; name: string } | null
  label: string
  onClose: () => void
  onConfirm: (id: number) => Promise<unknown>
}

/** Asks first. Says what goes with the record, or why it can't be deleted. */
export function ConfirmDelete({ kind, record, label, onClose, onConfirm }: Props) {
  const impact = useDeletionImpact(kind, record?.id ?? null)
  const can = impact.data?.can_delete

  const [error, setError] = useState<string | null>(null)

  function close() {
    setError(null)
    onClose()
  }

  async function confirm() {
    try {
      await onConfirm(record!.id)
      close()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <Modal open={record !== null} onClose={close} title={`Delete ${label}`}>
      <p className="mb-5">{impact.data?.message ?? "Checking what is linked."}</p>
      {error && <p role="alert" className="mb-4 rounded-[10px] bg-tint-rasp px-3 py-2 text-[13px] font-medium text-ink-rasp">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={close}>{can === false ? "Close" : "Cancel"}</Button>
        {can && <Button variant="danger" onClick={confirm}>{`Delete ${label}`}</Button>}
      </div>
    </Modal>
  )
}
