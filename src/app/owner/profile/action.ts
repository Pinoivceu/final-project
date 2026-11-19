"use server"
import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { requireOwner } from "@/lib/authz"
import { profileSchema } from "@/lib/validation/records"

export async function updateProfile(values: unknown) {
    const user = await requireOwner()
    const parsed = profileSchema.safeParse(values)
    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Data profil tidak valid.")
    }

    try {
        const { fullName, phoneNumber, image } = parsed.data

        const updateData: {
            fullName: string
            phoneNumber: string | null
            image?: string
        } = {
            fullName,
            phoneNumber: phoneNumber || null,
        }

        if (image !== undefined) {
            updateData.image = image || "/default-avatar.png"
        }

        await prisma.user.update({
            where: { id: user.id },
            data: updateData
        })

        revalidatePath("/owner/profile")
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        return { success: true }
    } catch (error: unknown) {
        console.error("UPDATE_PROFILE_ERROR:", error)
        return { success: false, error: "Gagal memperbarui profil." }
    }
}
