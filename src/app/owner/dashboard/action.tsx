"use server"
import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { requireOwner } from "@/lib/authz"
import { landCreateSchema, idLikeSchema } from "@/lib/validation/records"

export async function createLahan(land: unknown) {
  await requireOwner()
  const parsed = landCreateSchema.safeParse(land)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Data lahan tidak valid.")
  }

  try {
    const data = parsed.data
    const mandor = await prisma.user.findUnique({
      where: { id: data.mandorId },
      select: { role: true, status: true },
    })
    if (!mandor || mandor.role !== "mandor" || mandor.status !== "active") {
      throw new Error("Mandor yang dipilih tidak valid atau tidak aktif.")
    }

    await prisma.land.create({
      data: {
        landName: data.nama,
        mandorId: data.mandorId,
        coordinates: data.polygon as object,
        areaSize: data.luas,
        locationAddress: data.lokasi,
        image: data.image || "/default-kebun.jpg"
      }
    })
    revalidatePath("/owner/dashboard")
    revalidatePath("/owner/maps")
    revalidatePath("/owner/analytics")
    return { success: true }
  } catch (error) {
    if (error instanceof Error && error.message.includes("Mandor")) throw error
    console.error("CREATE_LAND_ERROR", error)
    throw new Error("Gagal membuat lahan.")
  }
}

export async function toggleLandStatus(landId: unknown, isActive: unknown) {
    await requireOwner()
    const parsedId = idLikeSchema.safeParse(landId)
    if (!parsedId.success || typeof isActive !== "boolean") {
        throw new Error("Data lahan tidak valid.")
    }

    try {
        await prisma.land.update({ where: { id: parsedId.data }, data: { isActive } })
        revalidatePath("/owner/dashboard")
        revalidatePath("/owner/maps")
        revalidatePath("/owner/analytics")
        revalidatePath(`/owner/dashboard/lands/${parsedId.data}`)
        return { success: true }
    } catch {
        return { success: false, error: "Gagal mengubah status lahan" }
    }
}
