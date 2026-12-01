"use client"

import { useState, type ComponentType } from "react"
import { ClipboardList, Clock, Play, Timer } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TaskCard, type TaskItem } from "./task-card"
import { TaskDetailSheet } from "./task-detail-sheet"

type Column = {
  key: string
  label: string
  icon: ComponentType<{ className?: string }>
  emptyText: string
}

const COLUMNS: Column[] = [
  {
    key: "pending",
    label: "Menunggu",
    icon: Timer,
    emptyText: "Tidak ada tugas baru.",
  },
  {
    key: "in_progress",
    label: "Dikerjakan",
    icon: Play,
    emptyText: "Tidak ada tugas yang sedang dikerjakan.",
  },
  {
    key: "on_approval",
    label: "Review pemilik",
    icon: Clock,
    emptyText: "Tidak ada tugas yang menunggu persetujuan.",
  },
]

export function TaskBoard({ tasks }: { tasks: TaskItem[] }) {
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  function handleOpenDetail(task: TaskItem) {
    setSelectedTask(task)
    setSheetOpen(true)
  }

  return (
    <>
      <div className="hidden gap-4 md:grid md:grid-cols-3">
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter((task) => task.status === column.key)
          const Icon = column.icon
          return (
            <section key={column.key} className="flex min-w-0 flex-col gap-3">
              <div className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2.5 ring-1 ring-border">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Icon className="size-4 text-muted-foreground" />
                  {column.label}
                </div>
                <span className="rounded-full bg-background px-2 py-0.5 text-xs font-medium tabular-nums ring-1 ring-border">
                  {columnTasks.length}
                </span>
              </div>
              <div className="flex flex-col gap-3">
                {columnTasks.length > 0 ? (
                  columnTasks.map((task) => (
                    <TaskCard key={task.id} task={task} onOpenDetail={handleOpenDetail} />
                  ))
                ) : (
                  <EmptyState
                    icon={ClipboardList}
                    title="Kolom kosong"
                    description={column.emptyText}
                    className="py-10"
                  />
                )}
              </div>
            </section>
          )
        })}
      </div>

      <div className="md:hidden">
        <Tabs defaultValue="pending" className="w-full flex-col">
          <TabsList className="grid h-auto w-full grid-cols-3">
            {COLUMNS.map((column) => (
              <TabsTrigger key={column.key} value={column.key} className="flex-col gap-1 py-2 text-xs sm:flex-row">
                <span>{column.label}</span>
                <span className="rounded-full bg-background px-1.5 tabular-nums">
                  {tasks.filter((task) => task.status === column.key).length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          {COLUMNS.map((column) => {
            const columnTasks = tasks.filter((task) => task.status === column.key)
            return (
              <TabsContent key={column.key} value={column.key} className="mt-4 w-full">
                <div className="flex flex-col gap-3">
                  {columnTasks.length > 0 ? (
                    columnTasks.map((task) => (
                      <TaskCard key={task.id} task={task} onOpenDetail={handleOpenDetail} />
                    ))
                  ) : (
                    <EmptyState
                      icon={ClipboardList}
                      title="Kolom kosong"
                      description={column.emptyText}
                      className="py-10"
                    />
                  )}
                </div>
              </TabsContent>
            )
          })}
        </Tabs>
      </div>

      <TaskDetailSheet task={selectedTask} open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  )
}
