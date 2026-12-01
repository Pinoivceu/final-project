"use client"
import Link from "next/link";
import Image from "next/image";
import { toggleLandStatus } from "./action";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuGroup
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button";
import { ArrowUpRight, MoreHorizontal } from "lucide-react";
import React from "react";
import { toast } from "sonner"
import { StatusBadge } from "@/components/status-badge";

export interface FieldsCardProps {
    id: string
    name: string;
    foreman: string;
    area: string;
    image: string;
    isActive: boolean;
}

export default function FieldsCard({
    id,
    name,
    foreman,
    area,
    image,
    isActive,
}: FieldsCardProps) {
    const handleToggleStatus = async (id: string, currentStatus: boolean) => {
        const newStatus = !currentStatus;
        const actionWord = newStatus ? "mengaktifkan" : "menonaktifkan";

        const toastId = toast.loading(`Sedang ${actionWord} lahan...`)
        try {
            const result = await toggleLandStatus(id, newStatus)
            if (!result.success) throw new Error(result.error)
            toast.success(`Lahan berhasil di${newStatus ? "aktifkan" : "nonaktifkan"}.`, {
                id: toastId,
                action: {
                    label: "Urungkan",
                    onClick: () => handleToggleStatus(id, newStatus),
                },
            })
        } catch (error) {
            toast.error(error instanceof Error ? error.message : `Gagal ${actionWord} lahan.`, {
                id: toastId,
            })
        }
    }

    return (
        <article className="group flex flex-col gap-4 overflow-hidden rounded-xl bg-card p-3 ring-1 ring-border transition-colors hover:ring-primary/35">
            <div className="flex min-h-10 items-start justify-between gap-2 px-1">
                <div className="min-w-0">
                    <Link href={`/owner/dashboard/lands/${id}`} className="line-clamp-1 font-semibold hover:text-primary focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                        {name}
                    </Link>
                    <StatusBadge tone={isActive ? "success" : "neutral"} className="mt-1.5 h-5">
                        {isActive ? "Aktif" : "Tidak aktif"}
                    </StatusBadge>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={(props) => (
                            <Button
                                {...props}
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Buka menu ${name}`}
                            >
                                <MoreHorizontal className="size-4" />
                            </Button>
                        )}
                    />

                    <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        </DropdownMenuGroup>

                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleToggleStatus(id, isActive)}>
                            {isActive ? "Nonaktifkan lahan" : "Aktifkan lahan"}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <Link
                href={`/owner/dashboard/lands/${id}`}
                className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
                <Image
                    src={image}
                    alt={name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className={`object-cover transition-transform duration-300 ${isActive ? "" : "opacity-70"}`}
                />
            </Link>

            <div className="flex flex-col gap-3 px-1">
                <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                    <span className="truncate">{foreman}</span>
                    <span className="shrink-0 font-medium text-foreground">{area}</span>
                </div>
                <Button nativeButton={false} variant="outline" size="sm" className="w-full justify-between" render={<Link href={`/owner/dashboard/lands/${id}`} />}>
                    Lihat lahan
                    <ArrowUpRight className="size-4" />
                </Button>
            </div>
        </article>

    )
}


