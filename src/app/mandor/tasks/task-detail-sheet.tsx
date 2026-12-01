"use client"

import { useState } from "react"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import {
    AlignLeft,
    Calendar,
    Clock3,
    Info,
    Play,
    SendHorizontal,
    AlertTriangle,
    CheckCircle2,
    MapPin,
} from "lucide-react"
import { toast } from "sonner"
import { startTask } from "./action"
import { type TaskItem, DeadlineBadge, getDaysLeft, ACTIVITY_COLOR, StatusIcon } from "./task-card"
import { SubmitTaskDialog } from "./submit-task-dialog"
import { RejectTaskDialog } from "./reject-task-dialog"
import { StatusBadge, taskStatusMeta } from "@/components/status-badge"
import Image from "next/image"

export function TaskDetailSheet({
    task,
    open,
    onOpenChange,
}: {
    task: TaskItem | null
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false)
    const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)

    if (!task) return null

    const daysLeft = getDaysLeft(task.dueDate)
    const activityColor = ACTIVITY_COLOR[task.activityType?.toLowerCase() as keyof typeof ACTIVITY_COLOR] ??
        "border-border bg-muted text-muted-foreground"

    async function handleStart() {
        toast.promise(startTask(task!.id), {
            loading: "Memulai tugas...",
            success: () => { onOpenChange(false); return "Tugas berhasil dimulai!" },
            error: (err) => err.message,
        })
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto p-4 sm:max-w-md sm:p-6">
                <SheetHeader className="border-b pb-4 mb-0">
                    <span className={`w-fit rounded-full border px-2.5 py-1 text-xs font-medium ${activityColor}`}>
                        {task.activityType}
                    </span>
                    <SheetTitle className="text-xl leading-tight">{task.title}</SheetTitle>
                    <SheetDescription>
                        Detail instruksi dan progres pengerjaan tugas Anda.
                    </SheetDescription>
                </SheetHeader>

                <div className="py-6 space-y-5 flex-1">
                    {/* Rejection Alert */}
                    {task.rejectionReason && (
                        <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/8 p-4 text-destructive">
                            <AlertTriangle className="size-5 shrink-0 mt-0.5" />
                            <div>
                                <p className="mb-1 text-xs font-medium">Dikembalikan oleh pemilik</p>
                                <p className="text-sm">{task.rejectionReason}</p>
                            </div>
                        </div>
                    )}

                    {/* Current Status */}
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border">
                        <div className="flex items-center gap-2">
                            <StatusIcon status={task.status} />
                            <span className="text-sm font-medium">Status Saat Ini</span>
                        </div>
                        <StatusBadge tone={taskStatusMeta[task.status]?.tone ?? "neutral"}>
                            {taskStatusMeta[task.status]?.label ?? task.status}
                        </StatusBadge>
                    </div>

                    {/* Description */}
                    <div className="flex gap-3">
                        <AlignLeft className="size-5 text-muted-foreground shrink-0 mt-0.5" />
                        <div>
                            <p className="mb-1 text-xs font-medium text-muted-foreground">Deskripsi</p>
                            <p className="text-sm leading-relaxed">{task.description || "Tidak ada deskripsi tambahan."}</p>
                        </div>
                    </div>

                    {/* Land */}
                    <div className="flex gap-3">
                        <MapPin className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                        <div>
                            <p className="mb-1 text-xs font-medium text-muted-foreground">Lahan</p>
                            <p className="text-sm font-medium">{task.land?.landName ?? "-"}</p>
                        </div>
                    </div>

                    {/* Deadline */}
                    <div className="flex gap-3">
                        <Calendar className="size-5 text-muted-foreground shrink-0 mt-0.5" />
                        <div>
                            <p className="mb-1 text-xs font-medium text-muted-foreground">Tenggat waktu</p>
                            <div className="flex items-center gap-2">
                                <p className="text-sm">
                                    {task.dueDate
                                        ? new Date(task.dueDate).toLocaleDateString("id-ID", {
                                            day: "numeric", month: "long", year: "numeric",
                                        })
                                        : "Tidak ada tenggat"}
                                </p>
                                <DeadlineBadge daysLeft={daysLeft} />
                            </div>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="flex gap-3">
                        <Clock3 className="size-5 text-muted-foreground shrink-0 mt-0.5" />
                        <div>
                            <p className="mb-2 text-xs font-medium text-muted-foreground">Riwayat</p>
                            <div className="space-y-1.5 text-xs text-muted-foreground">
                                <div className="flex justify-between">
                                    <span>Dibuat</span>
                                    <span className="font-medium text-foreground">
                                        {new Date(task.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                                    </span>
                                </div>
                                {task.startedAt && (
                                    <div className="flex justify-between">
                                        <span>Dimulai</span>
                                        <span className="font-medium text-foreground">
                                            {new Date(task.startedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                                        </span>
                                    </div>
                                )}
                                {task.completedAt && (
                                    <div className="flex justify-between">
                                        <span>Disubmit</span>
                                        <span className="font-medium text-foreground">
                                            {new Date(task.completedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                                        </span>
                                    </div>
                                )}
                                {task.verifiedAt && (
                                    <div className="flex justify-between">
                                        <span>Diverifikasi</span>
                                        <span className="font-medium text-success">
                                            {new Date(task.verifiedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Bukti Foto Hasil Kerja */}
                    {task.image && (
                        <div className="space-y-2 border-t pt-4">
                            <p className="text-xs font-medium text-muted-foreground">Bukti foto hasil kerja</p>
                            {(() => {
                                let images: string[] = [];
                                try {
                                    if (task.image.startsWith("[") && task.image.endsWith("]")) {
                                        images = JSON.parse(task.image);
                                    } else {
                                        images = [task.image];
                                    }
                                } catch {
                                    images = [task.image];
                                }

                                return (
                                    <div className="grid grid-cols-2 gap-3">
                                        {images.map((imgUrl: string, idx: number) => (
                                            <a
                                                key={idx}
                                                href={imgUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="relative aspect-video overflow-hidden rounded-lg border bg-muted transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                                                title="Klik untuk membuka gambar penuh"
                                            >
                                                <Image
                                                    src={imgUrl}
                                                    alt={`Bukti hasil kerja ${idx + 1}`}
                                                    fill
                                                    unoptimized
                                                    sizes="(max-width: 640px) 45vw, 200px"
                                                    className="object-cover"
                                                />
                                                <div className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-0.5 text-xs text-white">
                                                    Foto #{idx + 1}
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                );
                            })()}
                        </div>
                    )}

                    {/* System Log */}
                    <div className="pt-4 border-t">
                        <div className="flex items-center gap-2 mb-2 text-muted-foreground">
                            <Info className="size-4" />
                            <h4 className="text-xs font-medium">Log sistem</h4>
                        </div>
                        <div className="space-y-1 rounded bg-muted/40 p-3 text-xs text-muted-foreground">
                            <p>ID Tugas: #{task.id}</p>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="border-t pt-4 mt-auto">
                    {task.status === "pending" && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                className="flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => setIsRejectDialogOpen(true)}
                            >
                                Tolak tugas
                            </Button>
                            <Button className="flex-1" onClick={handleStart}>
                                <Play className="size-4" /> Mulai kerja
                            </Button>
                        </div>
                    )}
                    {task.status === "in_progress" && (
                        <div className="flex flex-col gap-2">
                            <Button
                                className="w-full gap-2"
                                onClick={() => setIsSubmitDialogOpen(true)}
                            >
                                <SendHorizontal className="size-4" /> Kirim ke pemilik
                            </Button>
                            <p className="text-center text-xs text-muted-foreground">
                                Kirim setelah seluruh pekerjaan dan bukti foto siap.
                            </p>
                        </div>
                    )}
                    {task.status === "on_approval" && (
                        <div className="flex items-center justify-center gap-2 rounded-lg border border-warning/20 bg-warning/8 py-3 text-sm font-medium text-warning">
                            <Clock3 className="size-4 shrink-0" />
                            Menunggu persetujuan pemilik
                        </div>
                    )}
                    {task.status === "completed" && (
                        <div className="flex items-center justify-center gap-2 rounded-lg border border-success/20 bg-success/8 py-3 text-sm font-medium text-success">
                            <CheckCircle2 className="size-4 shrink-0" />
                            Tugas sudah diverifikasi pemilik
                        </div>
                    )}
                </div>
            </SheetContent>
            <SubmitTaskDialog
                taskId={task.id}
                open={isSubmitDialogOpen}
                onOpenChange={setIsSubmitDialogOpen}
                onSuccess={() => onOpenChange(false)}
            />
            <RejectTaskDialog
                taskId={task.id}
                open={isRejectDialogOpen}
                onOpenChange={setIsRejectDialogOpen}
                onSuccess={() => onOpenChange(false)}
            />
        </Sheet>
    )
}
