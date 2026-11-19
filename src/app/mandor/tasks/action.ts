"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { assertMandorTask, requireMandor } from "@/lib/authz"
import { rejectReasonSchema, taskIdSchema } from "@/lib/validation/records"
import { normalizeTaskImages } from "@/lib/task-images"

export async function startTask(taskId: unknown) {
    const user = await requireMandor()
    const parsedId = taskIdSchema.safeParse(taskId)
    if (!parsedId.success) throw new Error("ID tugas tidak valid.")

    try {
        const task = await prisma.task.findUnique({ where: { id: parsedId.data } })

        if (!task) throw new Error("Tugas tidak ditemukan.")
        assertMandorTask(user, task)
        if (task.status !== "pending")
            throw new Error("Hanya tugas berstatus 'pending' yang bisa dimulai.")

        await prisma.task.update({
            where: { id: parsedId.data },
            data: {
                status: "in_progress",
                startedAt: new Date(),
                rejectionReason: null, // clear any previous rejection reason
            },
        })

        revalidatePath("/mandor/tasks")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("START_TASK_ERROR", error)
        throw new Error(error instanceof Error ? error.message : "Gagal memulai tugas.")
    }
}

export async function submitTask(taskId: unknown, imageUrl?: unknown) {
    const user = await requireMandor()
    const parsedId = taskIdSchema.safeParse(taskId)
    if (!parsedId.success) throw new Error("ID tugas tidak valid.")
    const normalizedImage = normalizeTaskImages(imageUrl)

    try {
        const task = await prisma.task.findUnique({ where: { id: parsedId.data } })

        if (!task) throw new Error("Tugas tidak ditemukan.")
        assertMandorTask(user, task)
        if (task.status !== "in_progress")
            throw new Error("Hanya tugas yang sedang dikerjakan yang bisa disubmit.")

        await prisma.task.update({
            where: { id: parsedId.data },
            data: {
                status: "on_approval",
                completedAt: new Date(),
                image: normalizedImage,
            },
        })

        revalidatePath("/mandor/tasks")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        if (task.landId) {
            revalidatePath(`/owner/dashboard/lands/${task.landId}`)
        }
        revalidatePath("/owner/dashboard")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("SUBMIT_TASK_ERROR", error)
        throw new Error(error instanceof Error ? error.message : "Gagal mengajukan tugas ke owner.")
    }
}

export async function rejectTaskByMandor(taskId: unknown, reason: unknown) {
    const user = await requireMandor()
    const parsedId = taskIdSchema.safeParse(taskId)
    const parsedReason = rejectReasonSchema.safeParse(reason)
    if (!parsedId.success || !parsedReason.success) {
        throw new Error("Data penolakan tidak valid.")
    }

    try {
        const task = await prisma.task.findUnique({ where: { id: parsedId.data } })

        if (!task) throw new Error("Tugas tidak ditemukan.")
        assertMandorTask(user, task)
        if (task.status !== "pending")
            throw new Error("Hanya tugas berstatus 'pending' yang bisa ditolak.")

        await prisma.task.update({
            where: { id: parsedId.data },
            data: {
                status: "rejected_by_mandor",
                rejectionReason: parsedReason.data,
            },
        })

        revalidatePath("/mandor/tasks")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        if (task.landId) {
            revalidatePath(`/owner/dashboard/lands/${task.landId}`)
        }
        revalidatePath("/owner/dashboard")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("REJECT_TASK_MANDOR_ERROR", error)
        throw new Error(error instanceof Error ? error.message : "Gagal menolak tugas.")
    }
}

export async function getMandorTasks() {
    const user = await requireMandor()

    try {
        const tasks = await prisma.task.findMany({
            where: { mandorId: user.id },
            include: {
                land: { select: { landName: true } },
            },
            orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
        })
        return { success: true, tasks }
    } catch (error: unknown) {
        console.error("GET_MANDOR_TASKS_ERROR", error)
        return { success: false, tasks: [] }
    }
}

export async function deleteCompletedTask(taskId: unknown) {
    const user = await requireMandor()
    const parsedId = taskIdSchema.safeParse(taskId)
    if (!parsedId.success) throw new Error("ID tugas tidak valid.")

    try {
        const task = await prisma.task.findUnique({ where: { id: parsedId.data } })

        if (!task) throw new Error("Tugas tidak ditemukan.")
        assertMandorTask(user, task)
        if (task.status !== "completed")
            throw new Error("Hanya tugas yang sudah selesai yang bisa dihapus dari log.")

        await prisma.task.delete({ where: { id: parsedId.data } })

        revalidatePath("/mandor/tasks")
        revalidatePath("/mandor/dashboard")
        revalidatePath("/owner", "layout")
        return { success: true }
    } catch (error: unknown) {
        if (error instanceof Error && error.message.startsWith("Anda tidak")) throw error
        console.error("DELETE_COMPLETED_TASK_ERROR", error)
        throw new Error(error instanceof Error ? error.message : "Gagal menghapus tugas.")
    }
}
