"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import * as argon2 from "argon2"
import { requireOwner } from "@/lib/authz"
import { idLikeSchema, userCreateSchema } from "@/lib/validation/records"

export async function createUser(formData: unknown) {
    await requireOwner()
    const parsed = userCreateSchema.safeParse(formData)
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "Data user tidak valid.",
        }
    }

    try {
        const { initialPassword, ...data } = parsed.data
        await prisma.user.create({
            data: {
                fullName: data.fullName,
                username: data.username,
                role: data.role,
                phoneNumber: data.phoneNumber || null,
                password: await argon2.hash(initialPassword),
                status: "active",
            },
        })

        revalidatePath("/owner/users")
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")

        return { success: true }
    } catch (error) {
        console.error("CREATE_USER_ERROR", error)
        return { success: false, error: "Username sudah digunakan atau data user gagal disimpan." }
    }
}

export async function deleteUser(userId: unknown) {
    const currentUser = await requireOwner()
    const parsedId = idLikeSchema.safeParse(userId)
    if (!parsedId.success) return { success: false, error: "ID user tidak valid." }
    if (parsedId.data === currentUser.id) {
        return { success: false, error: "Anda tidak dapat menghapus akun sendiri." }
    }

    try {
        const target = await prisma.user.findUnique({
            where: { id: parsedId.data },
            select: { role: true },
        })
        if (!target) return { success: false, error: "User tidak ditemukan." }

        if (target.role === "owner") {
            const ownerCount = await prisma.user.count({ where: { role: "owner" } })
            if (ownerCount <= 1) {
                return { success: false, error: "Owner terakhir tidak dapat dihapus." }
            }
        }

        await prisma.user.delete({ where: { id: parsedId.data }, })

        revalidatePath("/owner/users")
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")

        return { success: true }
    } catch (error: unknown) {
       console.error("DELETE_USER_ERROR", error)
       return { success: false, error: "User masih terhubung ke data lahan atau tugas." }
    }
}

export async function getUser(userId: unknown) {
    await requireOwner()
    const parsedId = idLikeSchema.safeParse(userId)
    if (!parsedId.success) return { success: false, error: "ID user tidak valid." }
    try {
        const userData = await prisma.user.findUnique({
            where: { id: parsedId.data },
            select: {
                id: true,
                fullName: true,
                username: true,
                phoneNumber: true,
                role: true,
                status: true,
                image: true,
                joinedAt: true,
                lastLogin: true,
            },
        })


        return { success: true, userData }
    } catch {
        return { success: false, error: "Terjadi kesalahan" }
    }
}

export async function updateUserStatus(userId: unknown) {
    const currentUser = await requireOwner()
    const parsedId = idLikeSchema.safeParse(userId)
    if (!parsedId.success) return { success: false, error: "ID user tidak valid." }
    if (parsedId.data === currentUser.id) {
        return { success: false, error: "Anda tidak dapat menonaktifkan akun sendiri." }
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: parsedId.data },
            select: { status: true, role: true },
        })
        if (!user) return { success: false, error: "User tidak ditemukan." }

        if (user.status === "active" && user.role === "owner") {
            const activeOwnerCount = await prisma.user.count({
                where: { role: "owner", status: "active" },
            })
            if (activeOwnerCount <= 1) {
                return { success: false, error: "Owner aktif terakhir tidak dapat dinonaktifkan." }
            }
        }

        await prisma.user.update({
            where: { id: parsedId.data },
            data: { status: user.status === "active" ? "inactive" : "active" }
        })
        revalidatePath("/owner/users")
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        return { success: true, }
    } catch (error) {
        console.error("UPDATE_USER_STATUS_ERROR", error)
        return { success: false, error: "Terjadi kesalahan" }
    }
}
