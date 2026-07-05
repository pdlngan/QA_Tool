"use client"

import { cn } from "@/lib/utils"
import type { StatusFilter } from "@/lib/qa-types"

const FILTERS: StatusFilter[] = [
  "All",
  "Pass",
  "Fail",
  "Blocked",
  "Skipped",
  "Retest Needed",
  "Untested",
]

export function FilterBar({
  active,
  counts,
  onChange,
}: {
  active: StatusFilter
  counts: Record<StatusFilter, number>
  onChange: (filter: StatusFilter) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/30 px-4 py-2">
      {FILTERS.map((filter) => {
        const isActive = active === filter
        return (
          <button
            key={filter}
            type="button"
            onClick={() => onChange(filter)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {filter}
            <span
              className={cn(
                "rounded px-1 text-[10px] tabular-nums",
                isActive
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {counts[filter] ?? 0}
            </span>
          </button>
        )
      })}
    </div>
  )
}
