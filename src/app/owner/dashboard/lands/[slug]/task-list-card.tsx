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
import { MoreHorizontal, Edit, Trash2, CheckCircle2, Clock, XCircle, Loader2, AlertTriangle } from "lucide-react"
import React from "react"
import { toast } from "sonner"
import { deleteTask } from "./action"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TaskDetailSheet } from "@/components/sheet-task"
import { EditTaskForm } from "./form"
import type { TaskRow } from "@/lib/types"

type TaskListData = {
    success: boolean
    tasks: TaskRow[]
}

const STATUS_CONFIG: Record<string, { label: string, color: string, icon: React.ReactNode }> = {
    pending: {
        label: "Menunggu",
        color: "text-gray-500 dark:text-gray-400",
        icon: <Clock className="size-4" />
    },
    in_progress: {
        label: "Dikerjakan",
        color: "text-blue-600 dark:text-blue-400",
        icon: <Loader2 className="size-4 animate-spin" />
    },
    rejected_by_mandor: {
        label: "Ditolak Mandor",
        color: "text-red-600 dark:text-red-400",
        icon: <XCircle className="size-4" />
    },
    completed: {
        label: "Selesai",
        color: "text-green-600 dark:text-green-400",
        icon: <CheckCircle2 className="size-4" />
    }
}

export default function TaskList({ task }: { task: TaskListData }) {
    if (!task || !task.success || !task.tasks || task.tasks.length === 0) {
        return (
            <div className="text-center py-20 border-2 border-dashed rounded-xl text-muted-foreground">
                Tidak ada tugas untuk lahan ini.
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
                    <CheckCircle2 className="size-5 text-yellow-600" />
                    <h2 className="text-lg font-bold tracking-tight">Butuh Persetujuan</h2>
                    <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-bold">
                        {approvalTasks.length}
                    </span>
                </div>

                <div className="flex flex-row gap-4 overflow-x-auto pb-4 scrollbar-hide">
                    {approvalTasks.length > 0 ? (
                        approvalTasks.map((item) => (
                            <TaskCard key={item.id} item={item} className="min-w-75 border-l-4 border-l-yellow-500" />
                        ))
                    ) : (
                        <div className="w-full py-10 bg-muted/30 rounded-xl border border-dashed text-center text-sm text-muted-foreground italic">
                            Semua tugas sudah di-approve.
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
                                <h3 className={`text-sm font-bold uppercase tracking-widest ${STATUS_CONFIG[statusName]?.color || "text-primary"} flex items-center gap-2`}>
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
                                    <p className="text-xs text-center text-muted-foreground italic border-2 border-dashed rounded-lg py-12">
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
        <Card onClick={() => handleOpenDetail(item)} className={`shadow-sm group relative hover:shadow-md transition-shadow cursor-pointer ${borderClass} ${className}`}>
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
                                Delete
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
                    <div className="mb-2 flex items-start gap-1.5 text-[11px] bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-2.5 text-red-700 dark:text-red-400 leading-normal">
                        <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                        <span><b>Ditolak Mandor:</b> {item.rejectionReason}</span>
                    </div>
                )}
                <CardTitle className="text-md pr-6 leading-tight">
                    {item.title}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 pb-3">
                <p className="text-xs text-gray-600 line-clamp-2">
                    {item.description || "No description."}
                </p>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-gray-200 overflow-hidden shrink-0 border border-white shadow-sm">
                        {item.mandor?.image ? (
                            <img src={item.mandor.image} alt="mandor" className="h-full w-full object-cover" />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-[8px] bg-green-100 text-green-700 font-bold uppercase">
                                {item.mandor?.fullName?.charAt(0)}
                            </div>
                        )}
                    </div>
                    <span className="text-[10px] font-medium text-gray-500 truncate max-w-25">
                        {item.mandor?.fullName}
                    </span>
                </div>

                {item.dueDate && (
                    <span className="text-[9px] text-muted-foreground">
                        Due: {new Date(item.dueDate).toLocaleDateString()}
                    </span>
                )}
            </CardFooter>
        </Card>
    )
}
