import * as React from "react"

import { cn } from "@/lib/utils"
import { stripEmojis } from "@/lib/input-sanitization"

const NON_TEXT_INPUT_TYPES = new Set([
  "file",
  "checkbox",
  "radio",
  "date",
  "datetime-local",
  "time",
  "month",
  "week",
  "number",
  "password",
  "hidden",
  "color",
  "range",
])

export interface InputProps extends React.ComponentProps<"input"> {
  allowEmojis?: boolean
}

function Input({ className, type, onChange, allowEmojis = false, ...props }: InputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!allowEmojis && (!type || !NON_TEXT_INPUT_TYPES.has(type))) {
      const cleaned = stripEmojis(e.target.value)
      if (cleaned !== e.target.value) {
        e.target.value = cleaned
      }
    }
    onChange?.(e)
  }

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      onChange={handleChange}
      {...props}
    />
  )
}

export { Input }
