"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import React from "react"
import { toast } from "sonner"
import { deletePlant, updateplantStatus } from "./action"
import type { PlantRow } from "@/lib/types"
import { StatusBadge, plantStatusMeta } from "@/components/status-badge"

export type Plants = PlantRow

function PlantActions({ plant }: { plant: Plants }) {
    const [showDeleteDialog, setShowDeleteDialog] = React.useState(false)

    function handleDelete() {
        toast.promise(deletePlant(plant.id), {
            loading: "Sedang menghapus tanaman...",
            success: () => {
                setShowDeleteDialog(false)
                return "Tanaman berhasil dihapus!"
            },
            error: (error) => error.message,
        })
    }

    function handleDisable() {
        toast.promise(updateplantStatus(plant.id), {
            loading: "Mengubah status tanaman...",
            success: "Status berhasil diubah!",
            error: (error) => error.message,
        })
    }

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={(props) => (
                        <Button {...props} variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Buka menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    )}
                />
                <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        className="text-destructive cursor-pointer"
                        onClick={() => setShowDeleteDialog(true)}
                    >
                        Hapus tanaman
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDisable}>
                        Nonaktifkan
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus tanaman</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus tanaman ini?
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
                        <Button variant="destructive" onClick={handleDelete}>
                            Ya, hapus
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}

export const columns: ColumnDef<Plants>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        accessorKey: "variety",
        header: "Varietas",
    },
    
    {
        accessorKey: "plantedAt",
        header: "Ditanam",
        cell: ({ row }) => row.original.plantedAt
            ? new Date(row.original.plantedAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
            })
            : "-",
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
        id: "actions",
        cell: ({ row }) => <PlantActions plant={row.original} />,
    },
]
