import type { TestStatus } from "@/lib/qa-types"
import type { JiraIssueLink } from "@/lib/qa-types"

// Color coding for each status. Uses tokened utility strings so badges,
// selects and row highlights stay consistent.
export const statusMeta: Record<
  TestStatus,
  { badge: string; dot: string; label: string }
> = {
  Untested: {
    label: "Untested",
    dot: "bg-muted-foreground/50",
    badge: "border-border bg-muted text-muted-foreground",
  },
  Pass: {
    label: "Pass",
    dot: "bg-emerald-500",
    badge: "border-emerald-600/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  Fail: {
    label: "Fail",
    dot: "bg-destructive",
    badge: "border-destructive/25 bg-destructive/10 text-destructive",
  },
  Blocked: {
    label: "Blocked",
    dot: "bg-amber-500",
    badge: "border-amber-600/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  Skipped: {
    label: "Skipped",
    dot: "bg-slate-400",
    badge: "border-border bg-secondary text-secondary-foreground",
  },
  "Retest Needed": {
    label: "Retest Needed",
    dot: "bg-sky-500",
    badge: "border-sky-600/20 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  },
}

// Row background emphasis for statuses that need attention.
export const rowEmphasis: Partial<Record<TestStatus, string>> = {
  Fail: "bg-destructive/[0.04] hover:bg-destructive/[0.07]",
  "Retest Needed": "bg-sky-500/[0.04] hover:bg-sky-500/[0.08]",
}

export const jiraStatusMeta: Record<JiraIssueLink["status"], string> = {
  Open: "text-destructive",
  "In Progress": "text-amber-600 dark:text-amber-400",
  "In Review": "text-sky-600 dark:text-sky-400",
  Done: "text-emerald-600 dark:text-emerald-400",
}
