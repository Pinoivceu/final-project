"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { History } from "lucide-react"

import { DataTable } from "@/components/data-table"

type TreatmentLogRow = {
  activityType: string
  description: string | null
  executionDate: Date | string
  mandor: { fullName: string } | null
}

export function TreatmentLogsTable({
  columns,
  data,
}: {
  columns: ColumnDef<TreatmentLogRow>[]
  data: TreatmentLogRow[]
}) {
  return (
    <DataTable
      columns={columns}
      data={data}
      emptyIcon={History}
      emptyTitle="Belum ada riwayat perawatan"
      emptyDescription="Catatan perawatan lahan akan muncul di sini."
    />
  )
}
