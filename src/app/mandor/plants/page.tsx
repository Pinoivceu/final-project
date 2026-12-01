import prisma from "@/lib/prisma"
import { decrypt } from "@/lib/session"
import { cookies } from "next/headers"
import { Sprout } from "lucide-react"
import { PlantMap } from "./plant-map"
import { PlantsTable } from "./plants-table"
import { PageContainer, PageHeader, SectionHeader } from "@/components/page"


export default async function MandorPlantsPage() {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value
    const payload = await decrypt(sessionToken)
    const mandorId = payload?.userId as string

    // Fetch the land assigned to this mandor
    const land = await prisma.land.findFirst({
        where: { mandorId },
        select: { id: true, landName: true, areaSize: true, coordinates: true },
    })

    // Fetch all plants on this land
    const plants = land
        ? await prisma.plant.findMany({
            where: { landId: land.id },
            orderBy: { createdAt: "desc" },
        })
        : []



    return (
        <PageContainer>
            <PageHeader
                title="Tanaman"
                description={land
                    ? `${plants.length} tanaman terdaftar di ${land.landName}.`
                    : "Belum ada lahan yang ditugaskan."}
                icon={Sprout}
            />

            <div className="flex flex-col gap-3">
                <SectionHeader title="Distribusi tanaman" description="Posisi tanaman aktif pada peta lahan." />
                <PlantMap plants={plants} land={land} />
            </div>

            <div className="flex flex-col gap-4">
                <SectionHeader title="Daftar tanaman" description="Cari, perbarui, atau ubah status tanaman." />
                {land ? (
                    <PlantsTable data={plants} landId={land.id} />
                ) : (
                    <p className="text-sm text-muted-foreground">Tidak ada lahan untuk ditampilkan.</p>
                )}
            </div>

        </PageContainer>
    )
}
