"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import * as argon2 from "argon2"
import { requireMandor } from "@/lib/authz"
import { passwordChangeSchema, profileSchema } from "@/lib/validation/records"

export async function updateProfile(values: unknown) {
    const user = await requireMandor()
    const parsed = profileSchema.safeParse(values)
    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Data profil tidak valid.")
    }

    try {
        const { fullName, phoneNumber, image } = parsed.data

        await prisma.user.update({
            where: { id: user.id },
            data: {
                fullName,
                phoneNumber: phoneNumber || null,
                ...(image !== undefined && { image }),
            },
        })

        revalidatePath("/mandor/users")
        revalidatePath("/mandor/dashboard")
        return { success: true }
    } catch (error: unknown) {
        console.error("UPDATE_MANDOR_PROFILE_ERROR", error)
        throw new Error("Gagal memperbarui profil.")
    }
}

export async function changePassword(values: unknown) {
    const sessionUser = await requireMandor()
    const parsed = passwordChangeSchema.safeParse(values)
    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Data password tidak valid.")
    }

    try {
        const { currentPassword, newPassword } = parsed.data

        const user = await prisma.user.findUnique({ where: { id: sessionUser.id } })
        if (!user) throw new Error("Pengguna tidak ditemukan.")

        const isMatch = await argon2.verify(user.password, currentPassword)
        if (!isMatch) throw new Error("Password saat ini salah.")

        const hashedPassword = await argon2.hash(newPassword)

        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedPassword },
        })

        revalidatePath("/mandor/users")
        revalidatePath("/mandor/dashboard")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message === "Password saat ini salah.") throw error
        console.error("CHANGE_MANDOR_PASSWORD_ERROR", error)
        throw new Error("Gagal mengubah password.")
    }
}
