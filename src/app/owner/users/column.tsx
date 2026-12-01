"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import React from "react"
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
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuGroup
} from "@/components/ui/dropdown-menu"
import { deleteUser, updateUserStatus } from "./action"
import { toast } from "sonner"
import type { UserRow } from "@/lib/types"
import Image from "next/image"
import { StatusBadge, userStatusMeta } from "@/components/status-badge"

export type Users = UserRow

function UserActions({ user }: { user: Users }) {
    const [showDeleteDialog, setShowDeleteDialog] = React.useState(false)

    function handleDelete() {
        const remove = async () => {
            const result = await deleteUser(user.id)
            if (!result.success) throw new Error(result.error)
            setShowDeleteDialog(false)
            return result
        }
        toast.promise(remove(), {
            loading: "Sedang menghapus pengguna...",
            success: "Pengguna berhasil dihapus.",
            error: (error) => error.message,
            position: "top-right",
        })
    }

    function handleDisable() {
        const toggle = async () => {
            const result = await updateUserStatus(user.id)
            if (!result.success) throw new Error(result.error)
            return result
        }
        toast.promise(toggle(), {
            loading: "Mengubah status pengguna...",
            success: "Status pengguna berhasil diubah.",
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
                        Hapus pengguna
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDisable}>
                        Nonaktifkan
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus pengguna?</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus <strong>{user.fullName}</strong>?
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



export const columns: ColumnDef<Users>[] = [
    {
        accessorKey: "fullName",
        header: "Pengguna",
        cell: ({ row }) => {
            const user = row.original;
            return (
                <div className="flex items-center gap-3">
                    <Image
                        src={user.image || "/default-avatar.png"} // Fallback jika foto kosong
                        alt={user.fullName}
                        width={32}
                        height={32}
                        className="h-8 w-8 rounded-full object-cover border"
                    />
                    <span className="font-medium">{user.fullName}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "phoneNumber",
        header: "Nomor telepon",
    },
    {
        accessorKey: "role",
        header: "Peran",
        cell: ({ row }) => {
            const role = row.getValue("role") as string
            return <span>{role === "owner" ? "Pemilik" : role === "mandor" ? "Mandor" : role}</span>
        },
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.getValue("status") as string;
            const meta = userStatusMeta[status] ?? { label: status, tone: "neutral" as const }
            return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <UserActions user={row.original} />,
    },
]
