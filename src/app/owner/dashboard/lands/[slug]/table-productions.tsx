"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Scale } from "lucide-react"

import { DataTable } from "@/components/data-table"
import type { HarvestRow } from "@/lib/types"

export function ProductionTable({
  columns,
  data,
}: {
  columns: ColumnDef<HarvestRow>[]
  data: HarvestRow[]
}) {
  return (
    <DataTable
      columns={columns}
      data={data}
      emptyIcon={Scale}
      emptyTitle="Belum ada data panen"
      emptyDescription="Catat hasil panen untuk melihat riwayat produksi lahan ini."
    />
  )
}
