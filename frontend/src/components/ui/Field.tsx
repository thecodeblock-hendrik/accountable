import { cloneElement, type InputHTMLAttributes, type ReactElement, type SelectHTMLAttributes, type TextareaHTMLAttributes, useId } from "react"

import { cn } from "@/lib/cn"

const CONTROL =
  "w-full rounded-[10px] bg-page px-3 py-2 text-midnight outline-none ring-2 ring-transparent focus:ring-cerulean"

type FieldProps = { label: string; required?: boolean; error?: string; children: ReactElement<{ id?: string }> }

/** A label, a control and its error. The label is tied to the control by id. */
export function Field({ label, required, error, children }: FieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[13px] font-semibold">
        {label}
        {required && <span className="text-ink-rasp"> *</span>}
      </label>
      {cloneElement(children, { id })}
      {error && <span role="alert" className="mt-1 block text-xs font-medium text-ink-rasp">{error}</span>}
    </div>
  )
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(CONTROL, className)} {...props} />
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} className={cn(CONTROL, className)} {...props} />
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(CONTROL, className)} {...props} />
}
