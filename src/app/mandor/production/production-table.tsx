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
    ArrowUpDown,
    Plus,
    Scale,
} from "lucide-react"
import { toast } from "sonner"
import { deleteHarvest } from "./action"
import { EditProductionForm } from "./production-form"
import { AddProductionForm } from "./production-form"

export type HarvestRow = {
    id: string
    totalWeight: number
    harvestDate: Date
    variety: string | null
    notes: string | null
    landId: string
    createdAt: Date
}

function ActionsCell({ harvest }: { harvest: HarvestRow }) {
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [editOpen, setEditOpen] = useState(false)

    const handleDelete = () => {
        toast.promise(deleteHarvest(harvest.id), {
            loading: "Menghapus data panen...",
            success: "Data panen berhasil dihapus.",
            error: (err) => err.message,
        })
        setDeleteOpen(false)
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
                    <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setEditOpen(true)} className="gap-2 cursor-pointer">
                            <Pencil className="size-4" /> Edit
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

            </DropdownMenu >

            {/* Edit Dialog */}
            < Dialog open={editOpen} onOpenChange={setEditOpen} >
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Data Panen</DialogTitle>
                        <DialogDescription>Perbarui informasi hasil panen ini.</DialogDescription>
                    </DialogHeader>
                    <EditProductionForm harvest={harvest} onSuccess={() => setEditOpen(false)} />
                </DialogContent>
            </Dialog >

            {/* Delete Confirm */}
            < AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen} >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Data Panen?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Data panen seberat <b>{harvest.totalWeight} Kg</b> pada tanggal{" "}
                            <b>{new Date(harvest.harvestDate).toLocaleDateString("id-ID")}</b> akan dihapus permanen.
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
            </AlertDialog >
        </>
    )
}

export const harvestColumns: ColumnDef<HarvestRow>[] = [
    {
        accessorKey: "harvestDate",
        header: ({ column }) => (
            <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 gap-1 -ml-2"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
                Tanggal Panen
                <ArrowUpDown className="size-3" />
            </Button>
        ),
        cell: ({ row }) => (
            <span className="text-sm">
                {new Date(row.original.harvestDate).toLocaleDateString("id-ID", {
                    day: "numeric", month: "long", year: "numeric",
                })}
            </span>
        ),
        sortingFn: "datetime",
    },
    {
        accessorKey: "totalWeight",
        header: ({ column }) => (
            <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 gap-1 -ml-2"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
                Berat (Kg)
                <ArrowUpDown className="size-3" />
            </Button>
        ),
        cell: ({ row }) => (
            <span className="text-sm font-medium text-success">
                {row.original.totalWeight.toLocaleString("id-ID")} Kg
            </span>
        ),
        sortingFn: "basic",
    },
    {
        accessorKey: "variety",
        header: "Varietas",
        cell: ({ row }) => (
            <span className="text-sm">
                {row.original.variety || "-"}
            </span>
        ),
    },
    {
        accessorKey: "notes",
        header: "Catatan",
        cell: ({ row }) => (
            <span className="text-sm text-muted-foreground line-clamp-1 max-w-xs">
                {row.original.notes || "-"}
            </span>
        ),
    },
    {
        accessorKey: "createdAt",
        header: "Dicatat Pada",
        cell: ({ row }) => (
            <span className="text-xs text-muted-foreground">
                {new Date(row.original.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric", month: "short", year: "numeric",
                })}
            </span>
        ),
    },
    {
        id: "actions",
        header: "",
        cell: ({ row }) => <ActionsCell harvest={row.original} />,
    },
]

export function ProductionTable({ data, landId }: { data: HarvestRow[]; landId: string }) {
    const [addOpen, setAddOpen] = useState(false)

    return (
        <DataTable
            columns={harvestColumns}
            data={data}
            searchColumn="notes"
            searchPlaceholder="Cari catatan..."
            emptyIcon={Scale}
            emptyTitle="Belum ada data panen"
            emptyDescription="Catat hasil panen untuk melihat riwayat produksinya."
            initialSorting={[{ id: "harvestDate", desc: true }]}
            toolbar={
                <Dialog open={addOpen} onOpenChange={setAddOpen}>
                    <DialogTrigger render={
                        <Button size="sm" className="shrink-0 gap-2">
                            <Plus className="size-4" /> Tambah produksi
                        </Button>
                    } />
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Catat hasil panen</DialogTitle>
                            <DialogDescription>Masukkan data hasil panen untuk lahan ini.</DialogDescription>
                        </DialogHeader>
                        <AddProductionForm landId={landId} onSuccess={() => setAddOpen(false)} />
                    </DialogContent>
                </Dialog>
            }
        />
    )
}
