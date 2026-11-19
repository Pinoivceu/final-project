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
            loading: "Sedang menghapus user...",
            success: "User berhasil dihapus!",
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
            loading: "Mengubah status user...",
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
                        Delete User
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDisable}>
                        Nonaktifkan
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus User</DialogTitle>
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
                            Delete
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
        header: "User",
        cell: ({ row }) => {
            const user = row.original;
            return (
                <div className="flex items-center gap-3">
                    <img
                        src={user.image || "/default-avatar.png"} // Fallback jika foto kosong
                        alt={user.fullName}
                        className="h-8 w-8 rounded-full object-cover border"
                    />
                    <span className="font-medium">{user.fullName}</span>
                </div>
            );
        },
    },
    {
        accessorKey: "phoneNumber",
        header: "Phone Number",
    },
    {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => (
            <span className="capitalize">{row.getValue("role")}</span>
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.getValue("status") as string;
            return (
                <div className={`px-2 py-1 rounded-full text-xs w-fit ${status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {status}
                </div>
            );
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <UserActions user={row.original} />,
    },
]
