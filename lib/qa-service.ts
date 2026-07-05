// Mock service layer. Every function is a placeholder that is structured so a
// real API call (Jira REST, XLSX upload endpoint, etc.) can be dropped in later
// without touching the UI components.

import * as XLSX from "xlsx"
import type { JiraIssueLink, TestCase, TestStatus, TestRun } from "./qa-types"

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2)

/**
 * Parse an uploaded XLSX file into TestCase rows.
 * Columns are matched loosely by header name so real-world sheets map cleanly.
 */
export async function importXlsx(
  file: File,
  roundNumber: number,
): Promise<TestCase[]> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: "array" })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  })

  const pick = (row: Record<string, unknown>, keys: string[]): string => {
    const entry = Object.entries(row).find(([k]) =>
      keys.some((key) => k.toLowerCase().trim().includes(key)),
    )
    return entry ? String(entry[1]).trim() : ""
  }

  return rows.map((row, i) => {
    const caseId = pick(row, ["case id", "caseid", "id", "tc"]) || `TC-${i + 1}`
    return {
      id: uid(),
      caseId,
      feature: pick(row, ["feature", "module", "area"]) || "General",
      title: pick(row, ["title", "name", "summary", "scenario"]) || caseId,
      steps: pick(row, ["step"]),
      expectedResult: pick(row, ["expected", "result"]),
      currentStatus: "Untested" as TestStatus,
      actualResult: "",
      notes: pick(row, ["note", "comment"]),
      attachments: [],
      roundNumber,
      history: [],
    }
  })
}

/**
 * Simulate creating a Jira bug for a failed case.
 * Replace the body with a POST to /rest/api/3/issue later.
 */
export async function createJiraIssue(
  testCase: TestCase,
  run: TestRun,
): Promise<JiraIssueLink> {
  // Simulate network latency.
  await new Promise((r) => setTimeout(r, 600))
  const num = Math.floor(100 + Math.random() * 900)
  const key = `${run.projectKey}-${num}`
  return {
    key,
    url: `https://jira.example.com/browse/${key}`,
    summary: `[${testCase.caseId}] ${testCase.title}`,
    status: "Open",
    createdAt: new Date().toISOString(),
    roundNumber: run.roundNumber,
  }
}

/**
 * Simulate refreshing Jira issue statuses.
 * Replace with a GET /rest/api/3/search later.
 */
export async function syncJiraStatus(
  links: JiraIssueLink[],
): Promise<JiraIssueLink[]> {
  await new Promise((r) => setTimeout(r, 500))
  const flow: JiraIssueLink["status"][] = [
    "Open",
    "In Progress",
    "In Review",
    "Done",
  ]
  return links.map((link) => {
    const idx = flow.indexOf(link.status)
    const next = flow[Math.min(idx + 1, flow.length - 1)]
    return { ...link, status: next }
  })
}
