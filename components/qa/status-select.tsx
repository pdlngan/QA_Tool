"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { STATUS_OPTIONS, type TestStatus } from "@/lib/qa-types"
import { statusMeta } from "./status-meta"

// Lightweight inline status dropdown (no external popover dependency needed).
export function StatusSelect({
  value,
  onChange,
}: {
  value: TestStatus
  onChange: (next: TestStatus) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const meta = statusMeta[value]

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex w-full items-center justify-between gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50",
          meta.badge,
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          <span className={cn("size-1.5 rounded-full", meta.dot)} />
          {meta.label}
        </span>
        <ChevronDown className="size-3 opacity-60" />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1 w-44 overflow-hidden rounded-md border border-border bg-popover p-1 shadow-md"
        >
          {STATUS_OPTIONS.map((option) => {
            const om = statusMeta[option]
            const active = option === value
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(option)
                    setOpen(false)
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-xs transition-colors hover:bg-muted",
                    active && "bg-muted",
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className={cn("size-1.5 rounded-full", om.dot)} />
                    {om.label}
                  </span>
                  {active && <Check className="size-3 text-foreground" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
