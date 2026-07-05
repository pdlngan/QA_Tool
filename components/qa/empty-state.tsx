"use client"

import { useRef } from "react"
import { FileSpreadsheet, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"

export function EmptyState({ onImport }: { onImport: (file: File) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground">
        <FileSpreadsheet className="size-6" />
      </span>
      <h2 className="mt-4 text-base font-semibold">No test cases imported</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground text-pretty">
        Import an XLSX file of manual test cases to build your round. Each sheet
        row becomes one editable case in the table.
      </p>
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
      <Button size="sm" className="mt-5" onClick={() => fileRef.current?.click()}>
        <Upload />
        Import XLSX
      </Button>
    </div>
  )
}
