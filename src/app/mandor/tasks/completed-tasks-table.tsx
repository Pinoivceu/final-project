"use client"

import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { CheckCircle2, History, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { DataTable } from "@/components/data-table"
import { StatusBadge } from "@/components/status-badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { deleteCompletedTask } from "./action"
import type { TaskItem } from "./task-card"

function formatDate(date: Date | null) {
  if (!date) return "-"
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function DeleteButton({ taskId }: { taskId: number }) {
  const [open, setOpen] = useState(false)

  async function handleDelete() {
    await toast.promise(deleteCompletedTask(taskId), {
      loading: "Menghapus tugas...",
      success: "Tugas berhasil dihapus dari log.",
      error: (error) => error.message,
    })
    setOpen(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label="Hapus tugas dari log">
            <Trash2 className="size-4" />
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus tugas dari log?</AlertDialogTitle>
          <AlertDialogDescription>
            Catatan tugas yang sudah selesai ini akan dihapus permanen.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={handleDelete}
          >
            Ya, hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

const columns: ColumnDef<TaskItem>[] = [
  {
    accessorKey: "title",
    header: "Tugas",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{row.original.land?.landName ?? "-"}</p>
      </div>
    ),
  },
  {
    accessorKey: "activityType",
    header: "Aktivitas",
    cell: ({ row }) => (
      <StatusBadge tone="neutral">
        {row.original.activityType}
      </StatusBadge>
    ),
  },
  {
    accessorKey: "completedAt",
    header: "Diselesaikan",
    cell: ({ row }) => <span>{formatDate(row.original.completedAt)}</span>,
  },
  {
    accessorKey: "verifiedAt",
    header: "Verifikasi",
    cell: ({ row }) =>
      row.original.verifiedAt ? (
        <span className="flex items-center gap-1.5 text-success">
          <CheckCircle2 className="size-3.5" /> {formatDate(row.original.verifiedAt)}
        </span>
      ) : (
        <StatusBadge tone="warning">Belum diverifikasi</StatusBadge>
      ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <DeleteButton taskId={row.original.id} />,
  },
]

export function CompletedTasksTable({ tasks }: { tasks: TaskItem[] }) {
  return (
    <DataTable
      columns={columns}
      data={tasks}
      searchColumn="title"
      searchPlaceholder="Cari tugas selesai..."
      emptyIcon={History}
      emptyTitle="Belum ada tugas selesai"
      emptyDescription="Tugas yang sudah disetujui akan muncul di sini."
    />
  )
}
