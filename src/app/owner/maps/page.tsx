import prisma from "@/lib/prisma"
import GlobalMapWrapper, { GlobalMapLand } from "./global-map-wrapper"
import { Map as MapIcon } from "lucide-react"
import { PageContainer, PageHeader } from "@/components/page"

export default async function MapsPage() {
  const today = new Date();
  const currentYear = today.getFullYear();
  // Use the last fully completed year if the current year is not over (not December)
  const targetYear = today.getMonth() === 11 ? currentYear : currentYear - 1;
  const [lands, activePlantCounts, harvestTotals] = await Promise.all([
    prisma.land.findMany({
      where: { isActive: true },
      orderBy: { landName: "asc" },
      select: {
        id: true,
        landName: true,
        image: true,
        coordinates: true,
        areaSize: true,
        mandor: {
          select: { fullName: true },
        },
        _count: {
          select: {
            plants: true,
            tasks: true,
            harvests: true,
            treatmentLogs: true,
          },
        },
        treatmentLogs: {
          select: {
            _count: {
              select: { documentations: true },
            },
          },
        },
      },
    }),
    prisma.plant.groupBy({
      by: ["landId"],
      where: { status: "active" },
      _count: { _all: true },
    }),
    prisma.harvest.groupBy({
      by: ["landId"],
      where: {
        harvestDate: {
          gte: new Date(`${targetYear}-01-01T00:00:00.000Z`),
          lt: new Date(`${targetYear + 1}-01-01T00:00:00.000Z`),
        },
      },
      _sum: { totalWeight: true },
    }),
  ])
  const activePlantsByLand = new Map(
    activePlantCounts.map((item) => [item.landId, item._count._all])
  )
  const harvestByLand = new Map(
    harvestTotals.map((item) => [item.landId, item._sum.totalWeight ?? 0])
  )

  // Calculate metrics for each land
  const mapData: GlobalMapLand[] = lands.map(land => {
    const activePlantCount = activePlantsByLand.get(land.id) ?? 0;
    
    // Density: Trees per Hectare
    const areaInHa = land.areaSize / 10000;
    const density = areaInHa > 0 ? (activePlantCount / areaInHa) : 0;

    // Total Production: Sum of harvests for the target year
    const totalProduction = harvestByLand.get(land.id) ?? 0;

    // Productivity: Kg per Tree (or Kg per Hectare if preferred, we use Kg/Tree based on previous cards)
    const productivity = activePlantCount > 0 ? (totalProduction / activePlantCount) : 0;

    return {
      id: land.id,
      name: land.landName,
      image: land.image,
      mandorName: land.mandor.fullName,
      coordinates: land.coordinates,
      areaSize: land.areaSize,
      plantCount: activePlantCount,
      totalPlantCount: land._count.plants,
      density,
      totalProduction,
      productivity,
      taskCount: land._count.tasks,
      harvestCount: land._count.harvests,
      treatmentLogCount: land._count.treatmentLogs,
      documentationCount: land.treatmentLogs.reduce(
        (total, treatmentLog) => total + treatmentLog._count.documentations,
        0
      ),
    };
  });

  return (
    <PageContainer>
      <PageHeader
        title="Peta global"
        description="Pantau seluruh lahan dan bandingkan kepadatan serta produktivitasnya."
        icon={MapIcon}
      />
      
      {/* Map Container */}
      <GlobalMapWrapper lands={mapData} />
    </PageContainer>
  )
}
