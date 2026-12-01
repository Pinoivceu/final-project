"use client"

import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Edit, Trash2, CheckCircle2, Clock, XCircle, Play, AlertTriangle } from "lucide-react"
import React from "react"
import { toast } from "sonner"
import { deleteTask } from "./action"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TaskDetailSheet } from "@/components/sheet-task"
import { EditTaskForm } from "./form"
import type { TaskRow } from "@/lib/types"
import { StatusBadge, taskStatusMeta } from "@/components/status-badge"
import Image from "next/image"

type TaskListData = {
    success: boolean
    tasks: TaskRow[]
}

const STATUS_CONFIG: Record<string, { label: string, icon: React.ReactNode }> = {
    pending: {
        label: "Menunggu",
        icon: <Clock className="size-4" />
    },
    in_progress: {
        label: "Dikerjakan",
        icon: <Play className="size-4" />
    },
    rejected_by_mandor: {
        label: "Ditolak Mandor",
        icon: <XCircle className="size-4" />
    },
    completed: {
        label: "Selesai",
        icon: <CheckCircle2 className="size-4" />
    }
}

export default function TaskList({ task }: { task: TaskListData }) {
    if (!task || !task.success || !task.tasks || task.tasks.length === 0) {
        return (
            <div className="rounded-xl border border-dashed bg-muted/30 px-6 py-14 text-center text-sm text-muted-foreground">
                Belum ada tugas untuk lahan ini.
            </div>
        );
    }

    // Filter tasks
    const approvalTasks = task.tasks.filter((t) => t.status === "on_approval");

    // Filter untuk section Grid di bagian bawah
    const otherStatuses = ["pending", "in_progress", "rejected_by_mandor", "completed"];

    return (
        <div className="flex flex-col gap-10">

            {/* SECTION 1: NEEDS APPROVAL (ROW) */}
            <section className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                    <CheckCircle2 className="size-5 text-warning" />
                    <h2 className="text-lg font-bold tracking-tight">Butuh Persetujuan</h2>
                    <span className="rounded-full bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
                        {approvalTasks.length}
                    </span>
                </div>

                <div className="flex flex-row gap-4 overflow-x-auto pb-4 scrollbar-hide">
                    {approvalTasks.length > 0 ? (
                        approvalTasks.map((item) => (
                            <TaskCard key={item.id} item={item} className="min-w-75 border-l-4 border-l-yellow-500" />
                        ))
                    ) : (
                        <div className="w-full rounded-xl border border-dashed bg-muted/30 py-10 text-center text-sm text-muted-foreground">
                            Tidak ada tugas yang menunggu persetujuan.
                        </div>
                    )}
                </div>
            </section>

            <hr />

            {/* SECTION 2: OTHER TASKS (GRID) */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {otherStatuses.map((statusName) => {
                    const filteredTasks = task.tasks.filter((t) => t.status === statusName);

                    return (
                        <div key={statusName} className="flex flex-col gap-4">
                            <div className="flex items-center justify-between border-b pb-2">
                                <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                                    {STATUS_CONFIG[statusName]?.icon || <Clock className="size-4" />}
                                    {STATUS_CONFIG[statusName]?.label || statusName.replace("_", " ")}
                                </h3>
                                <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-bold">
                                    {filteredTasks.length}
                                </span>
                            </div>

                            <div className="grid gap-4">
                                {filteredTasks.length > 0 ? (
                                    filteredTasks.map((item) => (
                                        <TaskCard key={item.id} item={item} />
                                    ))
                                ) : (
                                    <p className="rounded-lg border border-dashed py-12 text-center text-xs text-muted-foreground">
                                        Kosong
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </section>
        </div>
    )
}

function TaskCard({ item, className }: { item: TaskRow; className?: string }) {

    const [selectedTask, setSelectedTask] = React.useState<TaskRow | null>(null);
    const [isDetailOpen, setIsDetailOpen] = React.useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
    const [isEditOpen, setIsEditOpen] = React.useState(false);
    const handleDelete = (id: number) => {
        toast.promise(deleteTask(id), {
            loading: 'Sedang Menghapus ...',
            success: () => {
                setShowDeleteDialog(false);
                return 'Berhasil Dihapus!';
            },
            error: (err) => err.message || 'Gagal menghapus tugas.',
            position: "top-right"
        });
    }

    const handleOpenDetail = (task: TaskRow) => {
        setSelectedTask(task);
        setIsDetailOpen(true);
    };

    const borderClass = item.status === "rejected_by_mandor" ? "border-l-4 border-l-red-500" : "";

    return (
        <Card className={`relative bg-card shadow-none ring-border transition-colors hover:ring-primary/30 ${borderClass} ${className}`}>
            {/* Dropdown Menu di pojok kanan atas */}
            <div onClick={(e) => e.stopPropagation()} className="absolute top-2 right-2">
                <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>}>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => {
                                setSelectedTask(item)
                                setIsEditOpen(true)
                            }} className="cursor-pointer gap-2">
                                <Edit className="size-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setShowDeleteDialog(true)} className="cursor-pointer gap-2 text-destructive focus:text-destructive">
                                <Trash2 className="size-4" />Hapus
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
                <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Hapus Tugas</DialogTitle>
                            <DialogDescription>
                                Apakah Anda yakin ingin menghapus
                                Tindakan ini tidak dapat dibatalkan.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                variant="outline"
                                onClick={() => setShowDeleteDialog(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={() => {
                                    handleDelete(item.id)
                                    setShowDeleteDialog(false);
                                }}
                            >
                                Hapus
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="sm:max-w-125">
                        <DialogHeader>
                            <DialogTitle>Edit Informasi Tugas</DialogTitle>
                        </DialogHeader>
                        {selectedTask && (
                            <EditTaskForm
                                task={selectedTask}
                                onSuccess={() => setIsEditOpen(false)}
                            />
                        )}
                    </DialogContent>
                </Dialog>
                <TaskDetailSheet task={selectedTask} onOpenChange={setIsDetailOpen} open={isDetailOpen} />
            </div>

            <CardHeader className="p-4 pb-2">
                {item.status === "rejected_by_mandor" && item.rejectionReason && (
                    <div className="mb-2 flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/8 p-3 text-xs leading-5 text-destructive">
                        <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                        <span><b>Ditolak Mandor:</b> {item.rejectionReason}</span>
                    </div>
                )}
                <CardTitle className="pr-6 text-base leading-tight">
                    {item.title}
                </CardTitle>
                <StatusBadge tone={taskStatusMeta[item.status]?.tone ?? "neutral"} className="mt-2">
                    {taskStatusMeta[item.status]?.label ?? item.status}
                </StatusBadge>
            </CardHeader>
            <CardContent className="p-4 pt-0 pb-3">
                <p className="line-clamp-2 text-sm text-muted-foreground">
                    {item.description || "Tidak ada deskripsi tambahan."}
                </p>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="size-6 shrink-0 overflow-hidden rounded-full border bg-muted">
                        {item.mandor?.image ? (
                            <Image src={item.mandor.image} alt={item.mandor.fullName} width={24} height={24} className="size-full object-cover" />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-primary/10 text-xs font-medium text-primary">
                                {item.mandor?.fullName?.charAt(0)}
                            </div>
                        )}
                    </div>
                    <span className="max-w-32 truncate text-xs font-medium text-muted-foreground">
                        {item.mandor?.fullName}
                    </span>
                </div>

                {item.dueDate && (
                    <span className="text-xs text-muted-foreground">
                        {new Date(item.dueDate).toLocaleDateString("id-ID")}
                    </span>
                )}
            </CardFooter>
            <div className="px-4 pb-4">
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleOpenDetail(item)}>
                    Lihat detail
                </Button>
            </div>
        </Card>
    )
}
