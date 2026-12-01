import prisma from "@/lib/prisma"
import { decrypt } from "@/lib/session"
import { cookies } from "next/headers"
import { Scale } from "lucide-react"
import { ProductionLineChart } from "./production-chart"
import { ProductionTable } from "./production-table"
import { PageContainer, PageHeader, SectionHeader } from "@/components/page"


export default async function MandorProductionPage() {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value
    const payload = await decrypt(sessionToken)
    const mandorId = payload?.userId as string

    // Fetch the land assigned to this mandor
    const land = await prisma.land.findFirst({
        where: { mandorId },
        select: { id: true, landName: true },
    })

    // Fetch all harvest records for this land
    const harvests = land
        ? await prisma.harvest.findMany({
            where: { landId: land.id },
            orderBy: { harvestDate: "desc" },
        })
        : []

    // Stats calculations


    return (
        <PageContainer>
            <PageHeader
                title="Produksi"
                description={land
                    ? `${harvests.length} catatan panen di ${land.landName}.`
                    : "Belum ada lahan yang ditugaskan."}
                icon={Scale}
            />

            <ProductionLineChart data={harvests} />

            <div className="flex flex-col gap-4">
                <SectionHeader title="Riwayat panen" description="Semua catatan produksi lahan Anda." />
                {land ? (
                    <ProductionTable data={harvests} landId={land.id} />
                ) : (
                    <p className="text-sm text-muted-foreground">Tidak ada lahan untuk ditampilkan.</p>
                )}
            </div>

        </PageContainer>
    )
}
