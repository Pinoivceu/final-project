"use client"

import React, { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuGroup
} from "@/components/ui/dropdown-menu"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    MoreHorizontal,
    Pencil,
    Trash2,
    ToggleLeft,
    Plus,
    Sprout,
} from "lucide-react"
import { toast } from "sonner"
import { deletePlant, togglePlantStatus } from "./action"
import { EditPlantForm } from "./plant-form"
import type { PlantRow as SharedPlantRow } from "@/lib/types"
import { StatusBadge, plantStatusMeta } from "@/components/status-badge"

export type PlantRow = SharedPlantRow

function ActionsCell({ plant }: { plant: PlantRow }) {
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [editOpen, setEditOpen] = useState(false)

    const handleDelete = () => {
        toast.promise(deletePlant(plant.id), {
            loading: "Menghapus tanaman...",
            success: "Tanaman berhasil dihapus.",
            error: (err) => err.message,
        })
        setDeleteOpen(false)
    }

    const handleToggle = () => {
        toast.promise(togglePlantStatus(plant.id, plant.status), {
            loading: "Mengubah status...",
            success: `Status diubah ke ${plant.status === "active" ? "Tidak Aktif" : "Aktif"}`,
            error: (err) => err.message,
        })
    }

    return (
        <>
            <DropdownMenu>
                <DropdownMenuGroup>
                    <DropdownMenuTrigger
                        render={(props) => (
                            <Button {...props} variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Buka menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        )}
                    />
                    <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setEditOpen(true)} className="gap-2 cursor-pointer">
                            <Pencil className="size-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleToggle} className="gap-2 cursor-pointer">
                            <ToggleLeft className="size-4" />
                            {plant.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="gap-2 cursor-pointer text-destructive focus:text-destructive"
                            onClick={() => setDeleteOpen(true)}
                        >
                            <Trash2 className="size-4" /> Hapus
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenuGroup>
            </DropdownMenu>

            {/* Edit Dialog */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Tanaman #{plant.id}</DialogTitle>
                        <DialogDescription>Perbarui informasi tanaman ini.</DialogDescription>
                    </DialogHeader>
                    <EditPlantForm plant={plant} onSuccess={() => setEditOpen(false)} />
                </DialogContent>
            </Dialog>

            {/* Delete Confirm */}
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Tanaman?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tanaman <b>{plant.variety}</b> (#{plant.id}) akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={handleDelete}
                        >
                            Ya, Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}

export const plantColumns: ColumnDef<PlantRow>[] = [
    {
        accessorKey: "id",
        header: "ID",
        cell: ({ row }) => (
            <span className="font-mono text-xs text-muted-foreground">#{row.original.id}</span>
        ),
    },
    {
        accessorKey: "variety",
        header: "Varietas",
        cell: ({ row }) => (
            <span className="font-medium text-sm">{row.original.variety}</span>
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const meta = plantStatusMeta(row.original.status)
            return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
        },
    },
    {
        accessorKey: "plantedAt",
        header: "Ditanam",
        cell: ({ row }) => {
            const d = row.original.plantedAt
            if (!d) return <span className="text-xs text-muted-foreground">-</span>
            return (
                <span className="text-xs">
                    {new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </span>
            )
        },
    },
    {
        accessorKey: "locationCoordinate",
        header: "Koordinat",
        cell: ({ row }) => {
            const loc = row.original.locationCoordinate as { lat?: number; lng?: number } | null
            if (!loc?.lat || !loc?.lng) return <span className="text-xs text-muted-foreground">-</span>
            return (
                <span className="text-xs font-mono text-muted-foreground">
                    {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                </span>
            )
        },
    },
    {
        id: "actions",
        header: "",
        cell: ({ row }) => <ActionsCell plant={row.original} />,
    },
]

export function PlantsTable({ data, landId }: { data: PlantRow[]; landId: string }) {
    const [addOpen, setAddOpen] = useState(false)

    return (
        <DataTable
            columns={plantColumns}
            data={data}
            searchColumn="variety"
            searchPlaceholder="Cari varietas..."
            emptyIcon={Sprout}
            emptyTitle="Belum ada tanaman"
            emptyDescription="Tambahkan tanaman untuk mulai memantau distribusinya."
            toolbar={
                <Dialog open={addOpen} onOpenChange={setAddOpen}>
                    <DialogTrigger render={
                        <Button size="sm" className="gap-2 shrink-0">
                            <Plus className="size-4" /> Tambah tanaman
                        </Button>
                    } />
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Tambah tanaman baru</DialogTitle>
                            <DialogDescription>Daftarkan tanaman baru ke lahan ini.</DialogDescription>
                        </DialogHeader>
                        <AddPlantFormInline landId={landId} onSuccess={() => setAddOpen(false)} />
                    </DialogContent>
                </Dialog>
            }
        />
    )
}

// Inline AddPlantForm to avoid circular import issue
function AddPlantFormInline({ landId, onSuccess }: { landId: string; onSuccess?: () => void }) {
    const [Form, setForm] = React.useState<React.ComponentType<{
        landId: string
        onSuccess?: () => void
    }> | null>(null)
    React.useEffect(() => {
        import("./plant-form").then((m) => setForm(() => m.AddPlantForm))
    }, [])
    if (!Form) return <div className="py-8 text-center text-muted-foreground text-sm">Memuat form...</div>
    return <Form landId={landId} onSuccess={onSuccess} />
}
