"use client"

import { useRef } from "react"
import { ImagePlus, RotateCcw, History, X, Paperclip } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { TestCase } from "@/lib/qa-types"
import { StatusBadge } from "./status-badge"
import { JiraLinkBadge } from "./jira-link-badge"

export function CaseDetailsPanel({
  testCase,
  onClose,
  onFieldChange,
  onAddAttachment,
  onRetest,
}: {
  testCase: TestCase | null
  onClose: () => void
  onFieldChange: (
    id: string,
    field: "actualResult" | "notes",
    value: string,
  ) => void
  onAddAttachment: (id: string, name: string) => void
  onRetest: (id: string) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)

  if (!testCase) {
    return (
      <aside className="hidden w-80 shrink-0 border-l border-border bg-card xl:flex xl:flex-col">
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center text-sm text-muted-foreground">
          Select a test case to view details, log the actual result and manage
          its Jira bug.
        </div>
      </aside>
    )
  }

  const labelClass =
    "text-xs font-semibold uppercase tracking-wide text-muted-foreground"

  return (
    <aside className="fixed inset-0 z-40 flex flex-col border-l border-border bg-card xl:static xl:z-auto xl:w-80 xl:shrink-0">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold">
            {testCase.caseId}
          </span>
          <StatusBadge status={testCase.currentStatus} />
        </div>
        <Button variant="ghost" size="icon-sm" onClick={onClose}>
          <X />
          <span className="sr-only">Close details</span>
        </Button>
      </div>

      <div className="flex-1 space-y-4 overflow-auto p-4">
        <div>
          <h3 className="text-sm font-semibold text-pretty">{testCase.title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {testCase.feature} · Round {testCase.roundNumber}
          </p>
        </div>

        <div className="space-y-1.5">
          <span className={labelClass}>Steps</span>
          <p className="rounded-md border border-border bg-muted/40 p-2.5 text-xs whitespace-pre-line text-foreground">
            {testCase.steps || "No steps provided."}
          </p>
        </div>

        <div className="space-y-1.5">
          <span className={labelClass}>Expected Result</span>
          <p className="rounded-md border border-border bg-muted/40 p-2.5 text-xs text-foreground">
            {testCase.expectedResult || "—"}
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="actual-result" className={labelClass}>
            Actual Result
          </label>
          <textarea
            id="actual-result"
            value={testCase.actualResult}
            onChange={(e) =>
              onFieldChange(testCase.id, "actualResult", e.target.value)
            }
            rows={3}
            placeholder="What actually happened…"
            className="w-full resize-y rounded-md border border-border bg-background p-2 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="notes" className={labelClass}>
            Notes
          </label>
          <textarea
            id="notes"
            value={testCase.notes}
            onChange={(e) => onFieldChange(testCase.id, "notes", e.target.value)}
            rows={2}
            placeholder="Extra context, environment, links…"
            className="w-full resize-y rounded-md border border-border bg-background p-2 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>

        <div className="space-y-1.5">
          <span className={labelClass}>Attachments</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onAddAttachment(testCase.id, file.name)
              e.target.value = ""
            }}
          />
          <div className="flex flex-wrap gap-1.5">
            {testCase.attachments.map((name) => (
              <span
                key={name}
                className="inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-muted px-1.5 py-0.5 text-xs text-muted-foreground"
              >
                <Paperclip className="size-3 shrink-0" />
                <span className="truncate">{name}</span>
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={cn(
              "flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-background py-3 text-xs text-muted-foreground transition-colors hover:border-ring hover:text-foreground",
            )}
          >
            <ImagePlus className="size-4" />
            Add screenshot
          </button>
        </div>

        <div className="space-y-1.5">
          <span className={labelClass}>Jira Bug</span>
          <div className="rounded-md border border-border bg-muted/40 p-2.5">
            {testCase.jira ? (
              <JiraLinkBadge jira={testCase.jira} />
            ) : (
              <p className="text-xs text-muted-foreground">
                No bug linked. Mark this case as Fail to raise one
                automatically.
              </p>
            )}
          </div>
        </div>

        {testCase.history.length > 0 && (
          <div className="space-y-1.5">
            <span className={cn(labelClass, "flex items-center gap-1")}>
              <History className="size-3" />
              Previous Rounds
            </span>
            <ul className="space-y-1">
              {testCase.history.map((h) => (
                <li
                  key={h.roundNumber}
                  className="flex items-center justify-between rounded-md border border-border bg-background px-2 py-1 text-xs"
                >
                  <span className="text-muted-foreground">
                    Round {h.roundNumber}
                  </span>
                  <StatusBadge status={h.status} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="border-t border-border p-3">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => onRetest(testCase.id)}
        >
          <RotateCcw />
          Mark for Retest
        </Button>
      </div>
    </aside>
  )
}
