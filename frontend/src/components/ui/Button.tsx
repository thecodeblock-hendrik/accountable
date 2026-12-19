import type { ButtonHTMLAttributes } from "react"

import { cn } from "@/lib/cn"

const VARIANT = {
  primary: "bg-sea text-midnight",
  secondary: "bg-white text-midnight shadow-panel hover:bg-page",
  danger: "bg-raspberry text-white",
  ghost: "text-midnight hover:bg-page",
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANT }

export function Button({ variant = "primary", className, ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-[9px] font-semibold disabled:opacity-50",
        VARIANT[variant],
        className,
      )}
      {...props}
    />
  )
}
