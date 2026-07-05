import { ExternalLink, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { JiraIssueLink } from "@/lib/qa-types"
import { jiraStatusMeta } from "./status-meta"

export function JiraLinkBadge({
  jira,
  pending,
}: {
  jira?: JiraIssueLink
  pending?: boolean
}) {
  if (pending) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="size-3 animate-spin" />
        Creating bug…
      </span>
    )
  }

  if (!jira) {
    return <span className="text-xs text-muted-foreground/60">—</span>
  }

  return (
    <a
      href={jira.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`${jira.summary} · ${jira.status}`}
      className="group inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-xs font-medium text-foreground transition-colors hover:border-ring hover:bg-muted"
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          jira.status === "Done"
            ? "bg-emerald-500"
            : jira.status === "In Review"
              ? "bg-sky-500"
              : jira.status === "In Progress"
                ? "bg-amber-500"
                : "bg-destructive",
        )}
      />
      {jira.key}
      <span className={cn("font-sans text-[10px]", jiraStatusMeta[jira.status])}>
        {jira.status}
      </span>
      <ExternalLink className="size-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </a>
  )
}
