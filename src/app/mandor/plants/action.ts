"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { Prisma } from "../../../../client/generated/prisma/client"
import { assertMandorLand, requireMandor } from "@/lib/authz"
import {
    plantCreateSchema,
    plantIdSchema,
    plantUpdateSchema,
} from "@/lib/validation/records"

export async function createPlant(values: unknown) {
    const user = await requireMandor()
    const parsed = plantCreateSchema.safeParse({
        ...(values as Record<string, unknown>),
        coordinate:
            (values as { lat?: unknown; lng?: unknown }).lat &&
            (values as { lat?: unknown; lng?: unknown }).lng
                ? {
                    lat: (values as { lat?: unknown }).lat,
                    lng: (values as { lng?: unknown }).lng,
                }
                : undefined,
    })

    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Data tanaman tidak valid.")
    }

    try {
        const { variety, landId, plantedAt, coordinate } = parsed.data
        const land = await prisma.land.findUnique({
            where: { id: landId },
            select: { mandorId: true },
        })
        if (!land) throw new Error("Lahan tidak ditemukan.")
        assertMandorLand(user, land)

        const newPlant = await prisma.plant.create({
            data: {
                variety,
                status: "active",
                landId,
                plantedAt: plantedAt ?? null,
                locationCoordinate: coordinate ?? Prisma.JsonNull,
            },
        })

        revalidatePath("/mandor/plants")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true, data: newPlant }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("CREATE_PLANT_ERROR", error)
        throw new Error("Gagal menambahkan tanaman.")
    }
}

export async function updatePlant(values: unknown) {
    const user = await requireMandor()
    const parsed = plantUpdateSchema.safeParse({
        ...(values as Record<string, unknown>),
        coordinate:
            (values as { lat?: unknown; lng?: unknown }).lat &&
            (values as { lat?: unknown; lng?: unknown }).lng
                ? {
                    lat: (values as { lat?: unknown }).lat,
                    lng: (values as { lng?: unknown }).lng,
                }
                : undefined,
    })

    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Data tanaman tidak valid.")
    }

    try {
        const { id, variety, status, plantedAt, coordinate } = parsed.data
        const existing = await prisma.plant.findUnique({
            where: { id },
            select: { land: { select: { mandorId: true } } },
        })
        if (!existing) throw new Error("Tanaman tidak ditemukan.")
        assertMandorLand(user, existing.land)

        const updated = await prisma.plant.update({
            where: { id },
            data: {
                variety,
                status,
                plantedAt: plantedAt ?? null,
                locationCoordinate: coordinate ?? Prisma.JsonNull,
            },
        })

        revalidatePath("/mandor/plants")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true, data: updated }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("UPDATE_PLANT_ERROR", error)
        throw new Error("Gagal memperbarui tanaman.")
    }
}

export async function deletePlant(plantId: unknown) {
    const user = await requireMandor()
    const parsedId = plantIdSchema.safeParse(plantId)
    if (!parsedId.success) throw new Error("ID tanaman tidak valid.")

    try {
        const existing = await prisma.plant.findUnique({
            where: { id: parsedId.data },
            select: { land: { select: { mandorId: true } } },
        })
        if (!existing) throw new Error("Tanaman tidak ditemukan.")
        assertMandorLand(user, existing.land)

        await prisma.plant.delete({ where: { id: parsedId.data } })
        revalidatePath("/mandor/plants")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("DELETE_PLANT_ERROR", error)
        throw new Error("Gagal menghapus tanaman.")
    }
}

export async function togglePlantStatus(plantId: unknown, currentStatus: unknown) {
    const user = await requireMandor()
    const parsedId = plantIdSchema.safeParse(plantId)
    if (!parsedId.success || (currentStatus !== "active" && currentStatus !== "inactive")) {
        throw new Error("Data tanaman tidak valid.")
    }

    try {
        const existing = await prisma.plant.findUnique({
            where: { id: parsedId.data },
            select: { status: true, land: { select: { mandorId: true } } },
        })
        if (!existing) throw new Error("Tanaman tidak ditemukan.")
        assertMandorLand(user, existing.land)

        const newStatus = currentStatus === "active" ? "inactive" : "active"
        await prisma.plant.update({
            where: { id: parsedId.data },
            data: { status: newStatus },
        })
        revalidatePath("/mandor/plants")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true, newStatus }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("TOGGLE_PLANT_ERROR", error)
        throw new Error("Gagal mengubah status tanaman.")
    }
}
