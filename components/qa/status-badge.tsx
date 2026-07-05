import { cn } from "@/lib/utils"
import type { TestStatus } from "@/lib/qa-types"
import { statusMeta } from "./status-meta"

export function StatusBadge({
  status,
  className,
}: {
  status: TestStatus
  className?: string
}) {
  const meta = statusMeta[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        meta.badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  )
}
