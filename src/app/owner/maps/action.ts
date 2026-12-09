"use server"

import { del } from "@vercel/blob"
import { revalidatePath } from "next/cache"

import { requireOwner } from "@/lib/authz"
import prisma from "@/lib/prisma"
import { getTaskImageUrls } from "@/lib/task-images"
import { landDeleteSchema } from "@/lib/validation/records"

class DeleteLandError extends Error {}

function isVercelBlobUrl(value: string) {
  try {
    const url = new URL(value)
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    )
  } catch {
    return false
  }
}

export async function deleteLand(input: unknown) {
  await requireOwner()

  const parsed = landDeleteSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false as const, error: "Data konfirmasi tidak valid." }
  }

  const { landId, confirmationName } = parsed.data

  let result: {
    imageUrls: string[]
    counts: {
      plants: number
      tasks: number
      harvests: number
      treatmentLogs: number
    }
  }

  try {
    result = await prisma.$transaction(
      async (tx) => {
        const land = await tx.land.findUnique({
          where: { id: landId },
          select: {
            id: true,
            landName: true,
            image: true,
            tasks: {
              select: { id: true, image: true },
            },
            treatmentLogs: {
              select: {
                documentations: {
                  select: { photoUrl: true },
                },
              },
            },
            _count: {
              select: {
                plants: true,
                tasks: true,
                harvests: true,
                treatmentLogs: true,
              },
            },
          },
        })

        if (!land) {
          throw new DeleteLandError("Lahan tidak ditemukan atau sudah dihapus.")
        }
        if (land.landName !== confirmationName) {
          throw new DeleteLandError("Nama lahan tidak cocok. Penghapusan dibatalkan.")
        }

        const imageUrls = [
          land.image,
          ...land.treatmentLogs.flatMap((treatmentLog) =>
            treatmentLog.documentations.map(
              (documentation) => documentation.photoUrl
            )
          ),
          ...land.tasks.flatMap((task) => {
            try {
              return getTaskImageUrls(task.image)
            } catch {
              console.warn("DELETE_LAND_INVALID_TASK_IMAGE", {
                taskId: task.id,
              })
              return []
            }
          }),
        ].filter(
          (url): url is string =>
            typeof url === "string" && isVercelBlobUrl(url)
        )

        await tx.treatmentDocumentation.deleteMany({
          where: { treatmentLog: { landId } },
        })
        await tx.treatmentLog.deleteMany({ where: { landId } })
        await tx.harvest.deleteMany({ where: { landId } })
        await tx.task.deleteMany({ where: { landId } })
        await tx.plant.deleteMany({ where: { landId } })
        await tx.land.delete({ where: { id: landId } })

        return {
          imageUrls: [...new Set(imageUrls)],
          counts: land._count,
        }
      },
      { maxWait: 5_000, timeout: 20_000 }
    )
  } catch (error) {
    if (error instanceof DeleteLandError) {
      return { success: false as const, error: error.message }
    }

    console.error("DELETE_LAND_ERROR", error)
    return {
      success: false as const,
      error: "Lahan gagal dihapus. Tidak ada data yang diubah.",
    }
  }

  if (result.imageUrls.length > 0) {
    try {
      await del(result.imageUrls)
    } catch (error) {
      console.error("DELETE_LAND_BLOB_ERROR", error)
    }
  }

  try {
    revalidatePath("/owner/maps")
    revalidatePath("/owner/dashboard")
    revalidatePath("/owner/analytics")
    revalidatePath(`/owner/dashboard/lands/${landId}`)
  } catch (error) {
    console.error("DELETE_LAND_REVALIDATE_ERROR", error)
  }

  return { success: true as const, deleted: result.counts }
}
