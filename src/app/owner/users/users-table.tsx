"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Users } from "lucide-react"

import { DataTable } from "@/components/data-table"
import type { UserRow } from "@/lib/types"

export function DataTableUsers({
  columns,
  data,
}: {
  columns: ColumnDef<UserRow>[]
  data: UserRow[]
}) {
  return (
    <DataTable
      columns={columns}
      data={data}
      searchColumn="fullName"
      searchPlaceholder="Cari nama pengguna..."
      emptyIcon={Users}
      emptyTitle="Belum ada pengguna"
      emptyDescription="Tambahkan pemilik atau mandor untuk mulai mengelola akses."
    />
  )
}
