"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ClipboardCheck } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { TaskCard, type TaskItem } from "@/app/mandor/tasks/task-card"
import { TaskDetailSheet } from "@/app/mandor/tasks/task-detail-sheet"

export function DashboardTasks({ tasks }: { tasks: TaskItem[] }) {
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="Semua tugas sudah selesai"
        description="Tidak ada tugas aktif yang perlu dikerjakan saat ini."
      />
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onOpenDetail={(selected) => {
              setSelectedTask(selected)
              setSheetOpen(true)
            }}
          />
        ))}
      </div>
      <Button nativeButton={false} variant="ghost" size="sm" className="w-fit gap-1.5 px-0 text-muted-foreground" render={<Link href="/mandor/tasks" />}>
        Lihat semua tugas <ArrowRight className="size-4" />
      </Button>
      <TaskDetailSheet task={selectedTask} open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  )
}
