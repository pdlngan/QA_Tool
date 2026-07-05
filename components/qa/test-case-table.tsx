"use client"

import { cn } from "@/lib/utils"
import type { TestCase, TestStatus } from "@/lib/qa-types"
import { rowEmphasis } from "./status-meta"
import { StatusSelect } from "./status-select"
import { JiraLinkBadge } from "./jira-link-badge"

export function TestCaseTable({
  cases,
  selectedId,
  pendingJiraIds,
  onSelect,
  onStatusChange,
}: {
  cases: TestCase[]
  selectedId: string | null
  pendingJiraIds: Set<string>
  onSelect: (id: string) => void
  onStatusChange: (id: string, status: TestStatus) => void
}) {
  const th =
    "border-b border-border bg-muted/50 px-3 py-2 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap"
  const td = "border-b border-border px-3 py-2 align-top"

  return (
    <div className="min-w-0 flex-1 overflow-auto">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr>
            <th className={cn(th, "w-24")}>Case ID</th>
            <th className={cn(th, "w-28")}>Feature</th>
            <th className={cn(th, "min-w-52")}>Title</th>
            <th className={cn(th, "min-w-56")}>Steps</th>
            <th className={cn(th, "min-w-52")}>Expected Result</th>
            <th className={cn(th, "w-40")}>Status</th>
            <th className={cn(th, "w-16")}>Round</th>
            <th className={cn(th, "w-40")}>Jira Bug</th>
            <th className={cn(th, "min-w-40")}>Notes</th>
          </tr>
        </thead>
        <tbody>
          {cases.map((tc) => {
            const isSelected = tc.id === selectedId
            return (
              <tr
                key={tc.id}
                onClick={() => onSelect(tc.id)}
                className={cn(
                  "cursor-pointer transition-colors",
                  rowEmphasis[tc.currentStatus] ?? "hover:bg-muted/40",
                  isSelected && "bg-primary/[0.06] hover:bg-primary/[0.08]",
                )}
              >
                <td className={cn(td, "font-mono text-xs font-medium")}>
                  {tc.caseId}
                </td>
                <td className={td}>
                  <span className="inline-flex items-center rounded-md border border-border bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground whitespace-nowrap">
                    {tc.feature}
                  </span>
                </td>
                <td className={cn(td, "font-medium text-foreground")}>
                  {tc.title}
                </td>
                <td className={cn(td, "max-w-72 text-xs text-muted-foreground")}>
                  <span className="line-clamp-2 whitespace-pre-line">
                    {tc.steps || "—"}
                  </span>
                </td>
                <td className={cn(td, "max-w-72 text-xs text-muted-foreground")}>
                  <span className="line-clamp-2">{tc.expectedResult || "—"}</span>
                </td>
                <td className={td} onClick={(e) => e.stopPropagation()}>
                  <StatusSelect
                    value={tc.currentStatus}
                    onChange={(next) => onStatusChange(tc.id, next)}
                  />
                </td>
                <td className={cn(td, "text-center text-xs tabular-nums text-muted-foreground")}>
                  R{tc.roundNumber}
                </td>
                <td className={td} onClick={(e) => e.stopPropagation()}>
                  <JiraLinkBadge
                    jira={tc.jira}
                    pending={pendingJiraIds.has(tc.id)}
                  />
                </td>
                <td className={cn(td, "max-w-56 text-xs text-muted-foreground")}>
                  <span className="line-clamp-2">{tc.notes || "—"}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {cases.length === 0 && (
        <div className="px-4 py-12 text-center text-sm text-muted-foreground">
          No cases match the current filter or search.
        </div>
      )}
    </div>
  )
}
