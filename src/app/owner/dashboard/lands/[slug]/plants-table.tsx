"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Sprout } from "lucide-react"

import { DataTable } from "@/components/data-table"
import type { PlantRow } from "@/lib/types"

export function PlantsDataTable({
  columns,
  data,
}: {
  columns: ColumnDef<PlantRow>[]
  data: PlantRow[]
}) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchColumn="variety"
      searchPlaceholder="Cari varietas tanaman..."
      emptyIcon={Sprout}
      emptyTitle="Belum ada tanaman"
      emptyDescription="Tambahkan tanaman untuk mulai memantau distribusinya."
    />
  )
}
