"use server"
import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { requireOwner } from "@/lib/authz"
import {
    harvestCreateSchema,
    harvestIdSchema,
    idLikeSchema,
    landUpdateSchema,
    plantCreateSchema,
    plantIdSchema,
    rejectReasonSchema,
    taskCreateSchema,
    taskIdSchema,
    taskUpdateSchema,
} from "@/lib/validation/records"

export async function getTask(landId: unknown) {
    await requireOwner()
    const parsedLandId = idLikeSchema.safeParse(landId)
    if (!parsedLandId.success) return { success: false, tasks: [], error: "ID lahan tidak valid." }
    try {
        const tasks = await prisma.task.findMany({
            where: {
                landId: parsedLandId.data
            },
            include: {
                mandor: {
                    select: {
                        fullName: true,
                        image: true, // Ambil foto profil jika ada
                    }
                }
            }
        })


        return { success: true, tasks }
    } catch (error) {
        console.error("GET_TASK_ERROR", error)
        return { success: false, tasks: [], error: "Gagal memuat tugas." }
    }
}

export async function createTask(values: unknown) {
    await requireOwner()
    const parsed = taskCreateSchema.safeParse(values)
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "Data tugas tidak valid.",
        }
    }

    try {
        const { title, description, activityType, landId, dueDate } = parsed.data

        // 2. Ambil data Lahan untuk mendapatkan mandorId secara otomatis
        const land = await prisma.land.findUnique({
            where: { id: landId },
            select: { mandorId: true, }
        })

        if (!land) {
            throw new Error("Lahan tidak ditemukan.")
        }

        // 3. Simpan Task ke Database
        const newTask = await prisma.task.create({
            data: {
                title,
                description,
                activityType,
                status: "pending", // Status default saat tugas baru dibuat
                dueDate: dueDate ?? null,
                landId,
                mandorId: land.mandorId, // Diambil dari data lahan
            },
        })

        revalidatePath(`/owner/dashboard/lands/${landId}`)
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")

        return { success: true, data: newTask }

    } catch (error: unknown) {
        console.error("CREATE_TASK_ERROR:", error)
        return {
            success: false,
            error: error instanceof Error ? error.message : "Gagal membuat tugas. Silakan coba lagi."
        }
    }
}
export async function createHarvest(values: unknown) {
    await requireOwner()
    const parsed = harvestCreateSchema.safeParse(values)
    if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Data panen tidak valid.")
    }

    try {
        const { totalWeight, landId, harvestDate, variety, notes } = parsed.data

        const newHarvest = await prisma.harvest.create({
            data: {
                totalWeight,
                harvestDate: harvestDate ?? new Date(),
                variety: variety || null,
                notes: notes || "",
                landId: landId,
            },
        })

        revalidatePath(`/owner/dashboard/lands/${landId}`)
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")
        return { success: true, data: newHarvest }

    } catch (error: unknown) {
        console.error("CREATE_HARVEST_ERROR:", error)
        throw new Error("Gagal menyimpan data panen.")
    }
}


export async function createPlant(values: unknown) {
    await requireOwner()
    const raw = values as { locationCoordinate?: unknown }
    const parsed = plantCreateSchema.safeParse({
        ...(values as Record<string, unknown>),
        coordinate: raw.locationCoordinate,
    })
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "Data tanaman tidak valid.",
        }
    }

    try {
        const { variety, landId, coordinate } = parsed.data

        // 2. Pastikan Lahan tersebut ada
        const land = await prisma.land.findUnique({
            where: { id: landId },
        })

        if (!land) {
            throw new Error("Lahan tidak ditemukan.")
        }

        // 3. Simpan Tanaman ke Database
        const newPlant = await prisma.plant.create({
            data: {
                variety,
                locationCoordinate: coordinate,
                status: "active",    // Status default
                landId: landId,
            },
        })


        revalidatePath(`/owner/dashboard/lands/${landId}`)
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")

        return { success: true, data: newPlant }

    } catch (error: unknown) {
        console.error("CREATE_PLANT_ERROR:", error)
        return {
            success: false,
            error: error instanceof Error ? error.message : "Gagal menambahkan tanaman baru."
        }
    }
}

export async function getProduction(landId: unknown) {
    await requireOwner()
    const parsedLandId = idLikeSchema.safeParse(landId)
    if (!parsedLandId.success) return { success: false, harvest: [] }
    try {
        const harvest = await prisma.harvest.findMany({
            where: {
                landId: parsedLandId.data
            },
        })


        return { success: true, harvest }
    } catch {
        return { success: false, harvest: [] }
    }
}

export async function deletePlant(plantId: unknown) {
    await requireOwner()
    const parsedId = plantIdSchema.safeParse(plantId)
    if (!parsedId.success) throw new Error("ID tanaman tidak valid.")
    try {
        const plant = await prisma.plant.findUnique({
            where: { id: parsedId.data },
            select: { landId: true }
        })
        await prisma.plant.delete({ where: { id: parsedId.data }, })

        if (plant?.landId) {
            revalidatePath(`/owner/dashboard/lands/${plant.landId}`)
        }
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")

        return { success: true }
    } catch (error: unknown) {
        console.error("DELETE_PLANT_OWNER_ERROR", error)
        throw new Error("Gagal menghapus tanaman");
    }
}

export async function updateplantStatus(plantId: unknown) {
    await requireOwner()
    const parsedId = plantIdSchema.safeParse(plantId)
    if (!parsedId.success) return { success: false, error: "ID tanaman tidak valid." }
    try {
        const plant = await prisma.plant.findUnique({
            where: { id: parsedId.data },
            select: { status: true, landId: true }
        })
        let newStatus = "";
        if (plant?.status === "active") {
            newStatus = "inactive";
        } else {
            newStatus = "active";
        }

        await prisma.plant.update({
            where: { id: parsedId.data },
            data: { status: newStatus }
        })
        if (plant?.landId) {
            revalidatePath(`/owner/dashboard/lands/${plant.landId}`)
        }
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")
        return { success: true, }
    } catch {
        return { success: false, error: "Terjadi kesalahan" }
    }
}

export async function deleteProduction(productionId: unknown) {
    await requireOwner()
    const parsedId = harvestIdSchema.safeParse(productionId)
    if (!parsedId.success) throw new Error("ID panen tidak valid.")
    try {
        const harvest = await prisma.harvest.findUnique({
            where: { id: parsedId.data },
            select: { landId: true }
        })
        await prisma.harvest.delete({ where: { id: parsedId.data }, })

        if (harvest?.landId) {
            revalidatePath(`/owner/dashboard/lands/${harvest.landId}`)
        }
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")

        return { success: true }
    } catch (error: unknown) {
        console.error("DELETE_HARVEST_OWNER_ERROR", error)
        throw new Error("Gagal menghapus data panen");
    }
}

export async function deleteTask(taskId: unknown) {
    await requireOwner()
    const parsedId = taskIdSchema.safeParse(taskId)
    if (!parsedId.success) throw new Error("ID tugas tidak valid.")
    try {
        const task = await prisma.task.findUnique({
            where: { id: parsedId.data },
            select: { landId: true }
        })
        await prisma.task.delete({ where: { id: parsedId.data }, })

        if (task?.landId) {
            revalidatePath(`/owner/dashboard/lands/${task.landId}`)
        }
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")

        return { success: true }
    } catch (error: unknown) {
        console.error("DELETE_TASK_OWNER_ERROR", error)
        throw new Error("Gagal menghapus tugas");
    }
}

export async function updateTask(values: unknown) {
    await requireOwner()
    const parsed = taskUpdateSchema.safeParse(values)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message || "Data tugas tidak valid.")

    try {
        const { id, title, description, activityType, dueDate, status } = parsed.data;

        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                title,
                description,
                activityType,
                status,
                dueDate: dueDate ?? null,
            },
        });

        if (updatedTask.landId) {
            revalidatePath(`/owner/dashboard/lands/${updatedTask.landId}`)
        }
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")
        return { success: true };
    } catch (error: unknown) {
        console.error("UPDATE_TASK_OWNER_ERROR", error)
        throw new Error("Gagal memperbarui tugas.");
    }
}

export async function approveTask(task: unknown) {
    await requireOwner()
    const parsedId = taskIdSchema.safeParse((task as { id?: unknown })?.id)
    if (!parsedId.success) throw new Error("ID tugas tidak valid.")

    try {
        const existing = await prisma.task.findUnique({
            where: { id: parsedId.data },
            select: { status: true },
        })
        if (!existing) throw new Error("Tugas tidak ditemukan.")
        if (existing.status !== "on_approval") {
            throw new Error("Hanya tugas yang menunggu persetujuan yang bisa disetujui.")
        }

        const updatedTask = await prisma.task.update({
            where: { id: parsedId.data },
            data: {
                status: "completed",
                verifiedAt: new Date(), // Mencatat waktu verifikasi oleh owner
                completedAt: new Date(), // Memastikan waktu selesai tercatat jika belum
            },
        })

        if (updatedTask.landId) {
            revalidatePath(`/owner/dashboard/lands/${updatedTask.landId}`)
        }
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")
        return { success: true }
    } catch (error) {
        console.error("APPROVE_TASK_OWNER_ERROR", error)
        throw new Error(error instanceof Error ? error.message : "Gagal menyetujui tugas.")
    }
}

export async function rejectTask(taskId: unknown, reason: unknown) {
    await requireOwner()
    const parsedId = taskIdSchema.safeParse(taskId)
    const parsedReason = rejectReasonSchema.safeParse(reason)
    if (!parsedId.success || !parsedReason.success) {
        throw new Error("Data penolakan tidak valid.")
    }

    try {
        const existing = await prisma.task.findUnique({
            where: { id: parsedId.data },
            select: { status: true },
        })
        if (!existing) throw new Error("Tugas tidak ditemukan.")
        if (existing.status !== "on_approval") {
            throw new Error("Hanya tugas yang menunggu persetujuan yang bisa ditolak.")
        }

        const updatedTask = await prisma.task.update({
            where: { id: parsedId.data },
            data: {
                status: "pending",       // Status balik ke awal agar dikerjakan lagi
                rejectionReason: parsedReason.data,
                completedAt: null,       // Hapus tanggal selesai sebelumnya
                startedAt: null,         // Reset agar mandor harus menekan "Mulai" lagi
                verifiedAt: null,        // Pastikan verifikasi kosong
                image: null,             // Bersihkan gambar agar mandor mengunggah gambar baru nanti
            },
        })

        if (updatedTask.landId) {
            revalidatePath(`/owner/dashboard/lands/${updatedTask.landId}`)
        }
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")
        return { success: true }
    } catch (error: unknown) {
        console.error("REJECT_TASK_ERROR:", error)
        throw new Error(error instanceof Error ? error.message : "Gagal menolak tugas.")
    }
}

export async function editLand(values: unknown) {
    await requireOwner()
    const parsed = landUpdateSchema.safeParse(values)
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "Data lahan tidak valid.",
        }
    }

    try {
        const { id, landName, areaSize, locationAddress, mandorId, image } = parsed.data;
        const mandor = await prisma.user.findUnique({
            where: { id: mandorId },
            select: { role: true, status: true },
        })
        if (!mandor || mandor.role !== "mandor" || mandor.status !== "active") {
            return { success: false, error: "Mandor yang dipilih tidak valid atau tidak aktif." }
        }

        const dataToUpdate: {
            landName: string
            areaSize: number
            locationAddress: string | undefined
            mandorId: string
            image?: string
        } = {
            landName,
            areaSize,
            locationAddress,
            mandorId
        };

        // Only update image if a new one was uploaded
        if (image !== undefined) {
            dataToUpdate.image = image;
        }

        const updatedLand = await prisma.land.update({
            where: { id },
            data: dataToUpdate
        });

        revalidatePath(`/owner/dashboard/lands/${id}`);
        revalidatePath("/owner/dashboard");
        revalidatePath("/owner/maps");
        revalidatePath("/owner/analytics");

        return { success: true, data: updatedLand };
    } catch (error: unknown) {
        console.error("EDIT_LAND_ERROR:", error);
        return { success: false, error: "Gagal memperbarui lahan." };
    }
}
