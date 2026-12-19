import * as Dialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/cn"

type Props = { open: boolean; onClose: () => void; title: string; side?: boolean; children: ReactNode }

/** A centered dialog, or a panel on the right when `side` is set. */
export function Modal({ open, onClose, title, side, children }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-midnight/30" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed z-50 overflow-y-auto bg-white p-6 shadow-lift outline-none",
            side
              ? "inset-y-0 right-0 w-[440px] max-w-full rounded-l-2xl"
              : "left-1/2 top-1/2 w-[440px] max-w-[92vw] -translate-x-1/2 -translate-y-1/2 rounded-2xl",
          )}
        >
          <div className="mb-4 flex items-center justify-between">
            <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
            <Dialog.Close aria-label="Close" className="rounded-lg p-1 hover:bg-page">
              <X size={18} />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
