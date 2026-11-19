"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { assertMandorLand, requireMandor } from "@/lib/authz"
import {
    harvestCreateSchema,
    harvestIdSchema,
    harvestUpdateSchema,
} from "@/lib/validation/records"

export async function createHarvest(values: unknown) {
    const user = await requireMandor()
    const parsed = harvestCreateSchema.safeParse(values)
    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Data panen tidak valid.")
    }

    try {
        const { totalWeight, harvestDate, notes, variety, landId } = parsed.data
        const land = await prisma.land.findUnique({
            where: { id: landId },
            select: { mandorId: true },
        })
        if (!land) throw new Error("Lahan tidak ditemukan.")
        assertMandorLand(user, land)

        await prisma.harvest.create({
            data: {
                totalWeight,
                harvestDate: harvestDate ?? new Date(),
                variety: variety || null,
                notes: notes || null,
                landId,
            },
        })

        revalidatePath("/mandor/production")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("CREATE_HARVEST_ERROR", error)
        throw new Error("Gagal mencatat hasil panen.")
    }
}

export async function updateHarvest(values: unknown) {
    const user = await requireMandor()
    const parsed = harvestUpdateSchema.safeParse(values)
    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Data panen tidak valid.")
    }

    try {
        const { id, totalWeight, harvestDate, notes, variety } = parsed.data
        const existing = await prisma.harvest.findUnique({
            where: { id },
            select: { land: { select: { mandorId: true } } },
        })
        if (!existing) throw new Error("Data panen tidak ditemukan.")
        assertMandorLand(user, existing.land)

        await prisma.harvest.update({
            where: { id },
            data: {
                totalWeight,
                harvestDate: harvestDate ?? undefined,
                variety: variety || null,
                notes: notes || null,
            },
        })

        revalidatePath("/mandor/production")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("UPDATE_HARVEST_ERROR", error)
        throw new Error("Gagal memperbarui data panen.")
    }
}

export async function deleteHarvest(id: unknown) {
    const user = await requireMandor()
    const parsedId = harvestIdSchema.safeParse(id)
    if (!parsedId.success) throw new Error("ID panen tidak valid.")

    try {
        const existing = await prisma.harvest.findUnique({
            where: { id: parsedId.data },
            select: { land: { select: { mandorId: true } } },
        })
        if (!existing) throw new Error("Data panen tidak ditemukan.")
        assertMandorLand(user, existing.land)

        await prisma.harvest.delete({ where: { id: parsedId.data } })
        revalidatePath("/mandor/production")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("DELETE_HARVEST_ERROR", error)
        throw new Error("Gagal menghapus data panen.")
    }
}
