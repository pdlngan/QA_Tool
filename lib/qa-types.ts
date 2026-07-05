// Core domain types for the QA Round Tracker.
// Kept in one place so components can be split out cleanly later.

export type TestStatus =
  | "Untested"
  | "Pass"
  | "Fail"
  | "Blocked"
  | "Skipped"
  | "Retest Needed"

/**
 * A link between a failed test case and a Jira bug.
 * `status` mirrors the Jira issue state and is refreshed via syncJiraStatus().
 */
export type JiraIssueLink = {
  key: string // e.g. "PROJ-123"
  url: string
  summary: string
  status: "Open" | "In Progress" | "In Review" | "Done"
  createdAt: string // ISO timestamp
  roundNumber: number // round the bug was raised in
}

/**
 * A single result for a test case within a specific round.
 * History is preserved per round so previous outcomes are never lost.
 */
export type RoundResult = {
  roundNumber: number
  status: TestStatus
  actualResult?: string
  notes?: string
  jira?: JiraIssueLink
  executedAt?: string // ISO timestamp
}

/**
 * One row in the table. `currentStatus` reflects the active round;
 * `history` keeps every prior round's result.
 */
export type TestCase = {
  id: string // internal row id
  caseId: string // human facing id, e.g. "TC-001"
  feature: string
  title: string
  steps: string
  expectedResult: string
  currentStatus: TestStatus
  actualResult: string
  notes: string
  jira?: JiraIssueLink
  attachments: string[] // object urls / file names (mock)
  roundNumber: number
  history: RoundResult[]
}

/**
 * A testing round for a project build/spec version.
 */
export type TestRun = {
  id: string
  projectKey: string // Jira project key, e.g. "PROJ"
  projectName: string
  roundNumber: number
  buildVersion: string
  startedAt: string // ISO timestamp
}

export type StatusFilter = "All" | TestStatus

export const STATUS_OPTIONS: TestStatus[] = [
  "Untested",
  "Pass",
  "Fail",
  "Blocked",
  "Skipped",
  "Retest Needed",
]
