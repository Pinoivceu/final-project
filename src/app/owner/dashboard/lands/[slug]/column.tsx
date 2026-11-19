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
            position: "top-right",
        })
    }

    function handleDisable() {
        toast.promise(updateplantStatus(plant.id), {
            loading: "Mengubah status tanaman...",
            success: "Status berhasil diubah!",
            error: (error) => error.message,
            position: "top-right",
        })
    }

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={(props) => (
                        <Button {...props} variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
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
                        Delete Plant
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
                            Delete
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
        header: "Plants Id",
    },
    {
        accessorKey: "variety",
        header: "Variety",
    },
    
    {
        accessorKey: "plantedAt",
        header: "Planted At",
    },

    {
        accessorKey: "status",
        header: "Status",
    },
    {
        id: "actions",
        cell: ({ row }) => <PlantActions plant={row.original} />,
    },
]
