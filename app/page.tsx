"use client"

import { useMemo, useState } from "react"
import type {
  StatusFilter,
  TestCase,
  TestRun,
  TestStatus,
} from "@/lib/qa-types"
import { importXlsx, createJiraIssue, syncJiraStatus } from "@/lib/qa-service"
import {
  sampleCases,
  sampleProjects,
  sampleRounds,
  sampleRun,
} from "@/lib/qa-sample-data"
import { QaHeader } from "@/components/qa/qa-header"
import { FilterBar } from "@/components/qa/filter-bar"
import { TestCaseTable } from "@/components/qa/test-case-table"
import { CaseDetailsPanel } from "@/components/qa/case-details-panel"
import { EmptyState } from "@/components/qa/empty-state"

export default function Page() {
  const [run, setRun] = useState<TestRun>(sampleRun)
  const [cases, setCases] = useState<TestCase[]>(sampleCases)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<StatusFilter>("All")
  const [search, setSearch] = useState("")
  const [pendingJiraIds, setPendingJiraIds] = useState<Set<string>>(new Set())
  const [syncing, setSyncing] = useState(false)

  const selectedCase = cases.find((c) => c.id === selectedId) ?? null

  // --- Import -------------------------------------------------------------
  async function handleImport(file: File) {
    try {
      const imported = await importXlsx(file, run.roundNumber)
      if (imported.length) {
        setCases(imported)
        setSelectedId(null)
        setFilter("All")
      }
    } catch (err) {
      console.log("[v0] importXlsx failed:", err)
    }
  }

  // --- Inline status editing ---------------------------------------------
  async function updateCaseStatus(id: string, status: TestStatus) {
    setCases((prev) =>
      prev.map((c) => (c.id === id ? { ...c, currentStatus: status } : c)),
    )

    // Auto-create a Jira bug when a case is failed and none exists yet.
    const target = cases.find((c) => c.id === id)
    if (status === "Fail" && target && !target.jira) {
      setPendingJiraIds((prev) => new Set(prev).add(id))
      try {
        const jira = await createJiraIssue({ ...target, currentStatus: status }, run)
        setCases((prev) =>
          prev.map((c) => (c.id === id ? { ...c, jira } : c)),
        )
      } catch (err) {
        console.log("[v0] createJiraIssue failed:", err)
      } finally {
        setPendingJiraIds((prev) => {
          const next = new Set(prev)
          next.delete(id)
          return next
        })
      }
    }
  }

  // --- Details panel field edits -----------------------------------------
  function updateField(
    id: string,
    field: "actualResult" | "notes",
    value: string,
  ) {
    setCases((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    )
  }

  function addAttachment(id: string, name: string) {
    setCases((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, attachments: [...c.attachments, name] } : c,
      ),
    )
  }

  function markForRetest(id: string) {
    updateCaseStatus(id, "Retest Needed")
  }

  // --- Jira sync ----------------------------------------------------------
  async function handleSync() {
    setSyncing(true)
    try {
      const links = cases.map((c) => c.jira).filter(Boolean) as NonNullable<
        TestCase["jira"]
      >[]
      const updated = await syncJiraStatus(links)
      const byKey = new Map(updated.map((l) => [l.key, l]))
      setCases((prev) =>
        prev.map((c) =>
          c.jira ? { ...c, jira: byKey.get(c.jira.key) ?? c.jira } : c,
        ),
      )
    } catch (err) {
      console.log("[v0] syncJiraStatus failed:", err)
    } finally {
      setSyncing(false)
    }
  }

  // --- Round handling -----------------------------------------------------
  function setCurrentRound(round: number) {
    setRun((prev) => ({ ...prev, roundNumber: round }))
    setCases((prev) =>
      prev.map((c) => {
        if (round <= c.roundNumber) return c
        // Archive the current result, then advance the case to the new round.
        const archived = {
          roundNumber: c.roundNumber,
          status: c.currentStatus,
          actualResult: c.actualResult,
          notes: c.notes,
          jira: c.jira,
          executedAt: new Date().toISOString(),
        }
        // Passed cases carry over as Pass; anything that needed attention
        // becomes "Retest Needed"; untouched cases reset to Untested.
        const nextStatus: TestStatus =
          c.currentStatus === "Pass"
            ? "Pass"
            : c.currentStatus === "Untested" || c.currentStatus === "Skipped"
              ? "Untested"
              : "Retest Needed"
        return {
          ...c,
          roundNumber: round,
          currentStatus: nextStatus,
          actualResult: "",
          history: [...c.history, archived],
        }
      }),
    )
  }

  function setProject(key: string) {
    const project = sampleProjects.find((p) => p.key === key)
    if (project) {
      setRun((prev) => ({
        ...prev,
        projectKey: project.key,
        projectName: project.name,
      }))
    }
  }

  // --- Derived: filter + search ------------------------------------------
  const visibleCases = useMemo(() => {
    const q = search.trim().toLowerCase()
    return cases.filter((c) => {
      const matchesFilter = filter === "All" || c.currentStatus === filter
      const matchesSearch =
        !q ||
        c.caseId.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.feature.toLowerCase().includes(q)
      return matchesFilter && matchesSearch
    })
  }, [cases, filter, search])

  const counts = useMemo(() => {
    const base: Record<StatusFilter, number> = {
      All: cases.length,
      Untested: 0,
      Pass: 0,
      Fail: 0,
      Blocked: 0,
      Skipped: 0,
      "Retest Needed": 0,
    }
    for (const c of cases) base[c.currentStatus] += 1
    return base
  }, [cases])

  return (
    <div className="flex h-screen flex-col bg-background font-sans text-foreground">
      <QaHeader
        projects={sampleProjects}
        currentProjectKey={run.projectKey}
        onProjectChange={setProject}
        rounds={sampleRounds}
        currentRound={run.roundNumber}
        onRoundChange={setCurrentRound}
        buildVersion={run.buildVersion}
        search={search}
        onSearchChange={setSearch}
        onImport={handleImport}
        onSync={handleSync}
        syncing={syncing}
      />

      {cases.length === 0 ? (
        <EmptyState onImport={handleImport} />
      ) : (
        <>
          <FilterBar active={filter} counts={counts} onChange={setFilter} />
          <div className="flex min-h-0 flex-1">
            <TestCaseTable
              cases={visibleCases}
              selectedId={selectedId}
              pendingJiraIds={pendingJiraIds}
              onSelect={setSelectedId}
              onStatusChange={updateCaseStatus}
            />
            <CaseDetailsPanel
              testCase={selectedCase}
              onClose={() => setSelectedId(null)}
              onFieldChange={updateField}
              onAddAttachment={addAttachment}
              onRetest={markForRetest}
            />
          </div>
        </>
      )}
    </div>
  )
}
