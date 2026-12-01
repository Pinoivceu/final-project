"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, Scale } from "lucide-react"

import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export type GlobalHarvestRow = {
  id: string
  totalWeight: number
  harvestDate: Date
  notes: string | null
  createdAt: Date
  land: {
    landName: string
    mandor: { fullName: string }
  }
}

function SortHeader({
  label,
  column,
}: {
  label: string
  column: { toggleSorting: (desc?: boolean) => void; getIsSorted: () => false | "asc" | "desc" }
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-2 h-8 gap-1 px-2"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      aria-label={`Urutkan ${label}`}
    >
      {label} <ArrowUpDown className="size-3" />
    </Button>
  )
}

export const harvestColumns: ColumnDef<GlobalHarvestRow>[] = [
  {
    accessorKey: "harvestDate",
    header: ({ column }) => <SortHeader label="Tanggal panen" column={column} />,
    cell: ({ row }) => (
      <span>
        {new Date(row.original.harvestDate).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </span>
    ),
    sortingFn: "datetime",
  },
  {
    accessorFn: (row) => row.land.landName,
    id: "landName",
    header: "Lahan",
    cell: ({ row }) => <span className="font-medium">{row.original.land.landName}</span>,
  },
  {
    accessorFn: (row) => row.land.mandor.fullName,
    id: "mandorName",
    header: "Mandor",
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.land.mandor.fullName}</span>
    ),
  },
  {
    accessorKey: "totalWeight",
    header: ({ column }) => <SortHeader label="Berat" column={column} />,
    cell: ({ row }) => (
      <span className="font-medium tabular-nums">
        {row.original.totalWeight.toLocaleString("id-ID")} Kg
      </span>
    ),
    sortingFn: "basic",
  },
  {
    accessorKey: "notes",
    header: "Catatan",
    cell: ({ row }) => (
      <span className="block max-w-52 truncate text-muted-foreground" title={row.original.notes ?? undefined}>
        {row.original.notes || "-"}
      </span>
    ),
  },
]

export function GlobalProductionTable({ data }: { data: GlobalHarvestRow[] }) {
  return (
    <Card className="gap-4 py-5">
      <CardHeader>
        <CardTitle>Data panen global</CardTitle>
        <CardDescription>Rincian seluruh hasil panen dari semua lahan.</CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={harvestColumns}
          data={data}
          searchColumn="landName"
          searchPlaceholder="Cari lahan..."
          emptyIcon={Scale}
          emptyTitle="Belum ada data panen"
          emptyDescription="Catatan produksi akan muncul setelah panen pertama."
          initialSorting={[{ id: "harvestDate", desc: true }]}
        />
      </CardContent>
    </Card>
  )
}
