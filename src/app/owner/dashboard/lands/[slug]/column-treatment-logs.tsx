"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"

type TreatmentLogRow = {
  activityType: string
  description: string | null
  executionDate: Date | string
  mandor: { fullName: string } | null
}

export const treatmentLogsColumns: ColumnDef<TreatmentLogRow>[] = [
  {
    accessorKey: "activityType",
    header: "Jenis Aktivitas",
    cell: ({ row }) => <Badge variant="secondary" className="font-medium">{row.original.activityType}</Badge>,
  },
  {
    accessorKey: "mandor.fullName",
    header: "Dikerjakan Oleh",
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.mandor?.fullName || "Anonim"}</span>,
  },
  {
    accessorKey: "executionDate",
    header: "Tanggal Pelaksanaan",
    cell: ({ row }) => {
      const date = row.original.executionDate;
      if (!date) return <span className="text-muted-foreground">-</span>;
      return (
        <span>
          {new Date(date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric"
          })}
        </span>
      );
    }
  },
  {
    accessorKey: "description",
    header: "Catatan Pelaksanaan",
    cell: ({ row }) => {
        const desc = row.original.description;
        return <span className="text-muted-foreground truncate max-w-[200px] inline-block" title={desc ?? undefined}>{desc || "Tidak ada catatan"}</span>;
    }
  }
]
