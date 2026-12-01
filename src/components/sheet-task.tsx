"use client"

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet"
import React from "react"
import { Badge } from "@/components/ui/badge"
import { Calendar, User, AlignLeft, Info, CheckCircle2, XCircle, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import type { TaskRow } from "@/lib/types"
import { approveTask, rejectTask } from "@/app/owner/dashboard/lands/[slug]/action"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog"
import { Textarea } from "./ui/textarea"
import { StatusBadge, taskStatusMeta } from "@/components/status-badge"
import Image from "next/image"

export function TaskDetailSheet({
    task,
    open,
    onOpenChange
}: {
    task: TaskRow | null,
    open: boolean,
    onOpenChange: (open: boolean) => void
}) {
    const [isRejectDialogOpen, setIsRejectDialogOpen] = React.useState(false)
    const [reason, setReason] = React.useState("")
    if (!task) return null;
    // Fungsi untuk memproses Approval atau Rejection
    const handleConfirmReject = async () => {
        if (!reason.trim()) {
            toast.error("Alasan penolakan tidak boleh kosong")
            return
        }

        await toast.promise(rejectTask(task.id, reason), {
            loading: "Mengembalikan tugas ke pending...",
            success: () => {
                setIsRejectDialogOpen(false) // Tutup dialog reject
                onOpenChange(false)         // Tutup sheet detail
                setReason("")               // Reset form
                return "Tugas berhasil dikembalikan ke pending"
            },
            error: (err) => err.message,
        })
    }
    const handleApprove = async () => {
        const payload = {
            id: task.id,
            status: "completed",
            // Jika approved, kita bisa set verifiedAt di server action
        };

        await toast.promise(approveTask(payload), {
            loading: "Menyetujui tugas...",
            success: () => {
                onOpenChange(false); // Tutup sheet setelah berhasil
                return "Tugas berhasil disetujui.";
            },
            error: (err) => err.message || "Gagal memperbarui status tugas",
        });
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="flex w-full flex-col overflow-y-auto p-4 sm:max-w-md sm:p-6">
                <div className="flex-1">
                    <SheetHeader className="border-b pb-4">
                            <Badge variant="outline" className="mb-2 w-fit">
                            {task.activityType}
                        </Badge>
                        <SheetTitle className="text-xl">{task.title}</SheetTitle>
                        <SheetDescription>
                            Detail instruksi dan status pengerjaan tugas.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="py-6 space-y-6">
                        {/* Status Section */}
                        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border">
                            <span className="text-sm font-medium">Status saat ini</span>
                            <StatusBadge tone={taskStatusMeta[task.status]?.tone ?? "neutral"}>
                                {taskStatusMeta[task.status]?.label ?? task.status}
                            </StatusBadge>
                        </div>

                        {/* Info Utama */}
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <AlignLeft className="size-5 text-muted-foreground shrink-0" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground">Deskripsi</p>
                                    <p className="text-sm leading-relaxed">{task.description || "Tidak ada deskripsi tambahan."}</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Calendar className="size-5 text-muted-foreground shrink-0" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground">Tenggat waktu</p>
                                    <p className="text-sm">
                                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString('id-ID', {
                                            day: 'numeric', month: 'long', year: 'numeric'
                                        }) : "-"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <User className="size-5 text-muted-foreground shrink-0" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground">Mandor penanggung jawab</p>
                                    <p className="text-sm font-medium">{task.mandor?.fullName}</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <MapPin className="size-5 text-muted-foreground shrink-0" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground">Lahan</p>
                                    <p className="text-sm font-medium">{task.land?.landName ?? "-"}</p>
                                </div>
                            </div>
                        </div>

                        {/* Alasan Penolakan Mandor */}
                        {task.status === "rejected_by_mandor" && task.rejectionReason && (
                            <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/8 p-4 text-destructive">
                                <XCircle className="size-5 shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-xs font-medium">Ditolak oleh mandor</p>
                                    <p className="text-sm leading-relaxed">{task.rejectionReason}</p>
                                </div>
                            </div>
                        )}

                        {/* Bukti Foto Hasil Kerja Mandor */}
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

                        {/* Log Sistem */}
                        <div className="pt-6 border-t">
                            <div className="flex items-center gap-2 mb-3 text-muted-foreground">
                                <Info className="size-4" />
                                <h4 className="text-xs font-medium">Log sistem</h4>
                            </div>
                            <div className="space-y-1 rounded bg-muted/40 p-3 text-xs text-muted-foreground">
                                <p>Dibuat pada: {new Date(task.createdAt).toLocaleString('id-ID')}</p>
                                <p>ID Tugas: {task.id}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* DYNAMIC FOOTER ACTIONS */}
                {task.status === "on_approval" && (
                    <div className="border-t pt-4 mt-auto">
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                variant="outline"
                                className="w-full gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => setIsRejectDialogOpen(true)} // Buka Dialog Reject
                            >
                                <XCircle className="size-4" /> Kembalikan
                            </Button>
                            <Button
                                className="w-full gap-2"
                                onClick={() => handleApprove()}
                            >
                                <CheckCircle2 className="size-4" />
                                Setujui
                            </Button>
                        </div>
                        <p className="mt-3 text-center text-xs text-muted-foreground">
                            Persetujuan akan menandai tugas sebagai selesai.
                        </p>
                    </div>
                )}
            </SheetContent>
            <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
                <DialogContent className="sm:max-w-106.25">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-destructive">
                            <XCircle className="size-5" /> Kembalikan pengerjaan
                        </DialogTitle>
                        <DialogDescription>
                            Berikan alasan mengapa tugas ini dikembalikan ke status pending untuk dikerjakan ulang.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4">
                        <Textarea
                            placeholder="Contoh: Hasil pemupukan belum merata di barisan pohon blok A..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="min-h-25"
                        />
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleConfirmReject}
                            disabled={!reason.trim()}
                        >
                            Kembalikan tugas
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Sheet>
    )
}
