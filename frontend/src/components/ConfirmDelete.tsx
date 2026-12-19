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

  async function confirm() {
    await onConfirm(record!.id)
    onClose()
  }

  return (
    <Modal open={record !== null} onClose={onClose} title={`Delete ${label}`}>
      <p className="mb-5">{impact.data?.message ?? "Checking what is linked."}</p>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>{can === false ? "Close" : "Cancel"}</Button>
        {can && <Button variant="danger" onClick={confirm}>{`Delete ${label}`}</Button>}
      </div>
    </Modal>
  )
}
