"use client"

import { useState } from "react"
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  Play,
  SendHorizontal,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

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
import { Badge } from "@/components/ui/badge"
import { StatusBadge, taskStatusMeta } from "@/components/status-badge"
import { deleteCompletedTask, startTask } from "./action"
import { RejectTaskDialog } from "./reject-task-dialog"
import { SubmitTaskDialog } from "./submit-task-dialog"

export type TaskItem = {
  id: number
  title: string
  description: string | null
  activityType: string
  status: string
  image: string | null
  dueDate: Date | null
  startedAt: Date | null
  completedAt: Date | null
  verifiedAt: Date | null
  rejectionReason: string | null
  createdAt: Date
  land: { landName: string } | null
}

export function getDaysLeft(dueDate: Date | null): number | null {
  if (!dueDate) return null
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  return Math.ceil((due.getTime() - now.getTime()) / 86400000)
}

export const ACTIVITY_COLOR = {
  pemupukan: "border-border bg-muted text-muted-foreground",
  penyiraman: "border-info/20 bg-info/10 text-info",
  pemangkasan: "border-border bg-muted text-muted-foreground",
  penyemprotan: "border-warning/20 bg-warning/10 text-warning",
  pemanenan: "border-success/20 bg-success/10 text-success",
}

export function DeadlineBadge({ daysLeft }: { daysLeft: number | null }) {
  if (daysLeft === null) {
    return <StatusBadge tone="neutral">Tanpa tenggat</StatusBadge>
  }
  if (daysLeft < 0) {
    return <StatusBadge tone="danger">Terlambat {Math.abs(daysLeft)} hari</StatusBadge>
  }
  if (daysLeft === 0) {
    return <StatusBadge tone="danger">Jatuh tempo hari ini</StatusBadge>
  }
  if (daysLeft <= 3) {
    return <StatusBadge tone="warning">{daysLeft} hari lagi</StatusBadge>
  }
  return <StatusBadge tone="neutral">{daysLeft} hari lagi</StatusBadge>
}

export function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="size-4 shrink-0 text-success" />
    case "in_progress":
      return <Play className="size-4 shrink-0 text-info" />
    case "on_approval":
      return <Clock className="size-4 shrink-0 text-warning" />
    default:
      return <AlertTriangle className="size-4 shrink-0 text-muted-foreground" />
  }
}

export function TaskCard({
  task,
  onOpenDetail,
}: {
  task: TaskItem
  onOpenDetail: (task: TaskItem) => void
}) {
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)
  const daysLeft = getDaysLeft(task.dueDate)
  const activityColor =
    ACTIVITY_COLOR[task.activityType?.toLowerCase() as keyof typeof ACTIVITY_COLOR] ??
    "border-border bg-muted text-muted-foreground"

  async function handleStart() {
    await toast.promise(startTask(task.id), {
      loading: "Memulai tugas...",
      success: "Tugas berhasil dimulai.",
      error: (error) => error.message,
    })
  }

  return (
    <>
      <article className="flex min-w-0 flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-border transition-colors hover:ring-primary/30">
        {task.rejectionReason && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/8 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span><span className="font-medium">Dikembalikan:</span> {task.rejectionReason}</span>
          </div>
        )}

        <div className="flex items-start justify-between gap-2">
          <Badge variant="outline" className={activityColor}>
            {task.activityType}
          </Badge>
          <StatusBadge tone={taskStatusMeta[task.status]?.tone ?? "neutral"}>
            {taskStatusMeta[task.status]?.label ?? task.status}
          </StatusBadge>
        </div>

        <div>
          <h3 className="text-base font-semibold leading-snug tracking-[-0.01em]">{task.title}</h3>
          {task.description && (
            <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5" /> {task.land?.landName ?? "Lahan tidak diketahui"}
          </span>
          {task.dueDate && (
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              {new Date(task.dueDate).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <DeadlineBadge daysLeft={daysLeft} />
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-muted-foreground"
            onClick={() => onOpenDetail(task)}
          >
            Detail <ChevronRight className="size-4" />
          </Button>
        </div>

        {task.status === "pending" && (
          <div className="flex gap-2 border-t pt-4">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setIsRejectDialogOpen(true)}
            >
              Tolak
            </Button>
            <Button size="sm" className="flex-1 gap-1.5" onClick={handleStart}>
              <Play className="size-3.5" /> Mulai kerja
            </Button>
          </div>
        )}
        {task.status === "in_progress" && (
          <Button size="sm" className="w-full gap-2" onClick={() => setIsSubmitDialogOpen(true)}>
            <SendHorizontal className="size-3.5" /> Kirim ke pemilik
          </Button>
        )}
        {task.status === "on_approval" && (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-warning/20 bg-warning/8 px-3 py-2 text-sm text-warning">
            <Clock className="size-4" /> Menunggu persetujuan pemilik
          </div>
        )}
        {task.status === "completed" && (
          <div className="flex items-center gap-2">
            <div className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-success/20 bg-success/8 px-3 py-2 text-sm text-success">
              <CheckCircle2 className="size-4" /> Selesai dan terverifikasi
            </div>
            <AlertDialog>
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
                    Tugas ini akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() =>
                      toast.promise(deleteCompletedTask(task.id), {
                        loading: "Menghapus tugas...",
                        success: "Tugas berhasil dihapus.",
                        error: (error) => error.message,
                      })
                    }
                  >
                    Ya, hapus
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </article>

      <SubmitTaskDialog
        taskId={task.id}
        open={isSubmitDialogOpen}
        onOpenChange={setIsSubmitDialogOpen}
      />
      <RejectTaskDialog
        taskId={task.id}
        open={isRejectDialogOpen}
        onOpenChange={setIsRejectDialogOpen}
      />
    </>
  )
}
