"use client"

import { useRef } from "react"
import { FlaskConical, RefreshCw, Search, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Project = { key: string; name: string }

export function QaHeader({
  projects,
  currentProjectKey,
  onProjectChange,
  rounds,
  currentRound,
  onRoundChange,
  buildVersion,
  search,
  onSearchChange,
  onImport,
  onSync,
  syncing,
}: {
  projects: Project[]
  currentProjectKey: string
  onProjectChange: (key: string) => void
  rounds: number[]
  currentRound: number
  onRoundChange: (round: number) => void
  buildVersion: string
  search: string
  onSearchChange: (value: string) => void
  onImport: (file: File) => void
  onSync: () => void
  syncing: boolean
}) {
  const fileRef = useRef<HTMLInputElement>(null)

  const selectClass =
    "h-8 rounded-lg border border-border bg-background px-2 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
      <div className="flex flex-col gap-3 px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 pr-1">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <FlaskConical className="size-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              QA Round Tracker
            </span>
          </div>

          <span className="hidden h-5 w-px bg-border lg:block" />

          <label className="sr-only" htmlFor="project-select">
            Project
          </label>
          <select
            id="project-select"
            value={currentProjectKey}
            onChange={(e) => onProjectChange(e.target.value)}
            className={selectClass}
          >
            {projects.map((p) => (
              <option key={p.key} value={p.key}>
                {p.name}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="round-select">
            Round
          </label>
          <select
            id="round-select"
            value={currentRound}
            onChange={(e) => onRoundChange(Number(e.target.value))}
            className={selectClass}
          >
            {rounds.map((r) => (
              <option key={r} value={r}>
                Round {r}
              </option>
            ))}
          </select>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-2 py-1 font-mono text-xs text-muted-foreground",
            )}
          >
            {buildVersion}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 lg:w-64 lg:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search case ID, title, feature…"
              className="h-8 w-full rounded-lg border border-border bg-background pr-2 pl-7 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </div>

          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onImport(file)
              e.target.value = ""
            }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
          >
            <Upload />
            Import XLSX
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onSync}
            disabled={syncing}
          >
            <RefreshCw className={cn(syncing && "animate-spin")} />
            Sync Jira
          </Button>
        </div>
      </div>
    </header>
  )
}
