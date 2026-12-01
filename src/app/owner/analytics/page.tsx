import prisma from "@/lib/prisma"
import { GlobalProductionChart } from "./global-production-chart"
import { GlobalProductionTable } from "./global-production-table"
import { ChartNoAxesCombined } from "lucide-react"
import { PageContainer, PageHeader } from "@/components/page"

export default async function AnalyticsPage() {
  const harvests = await prisma.harvest.findMany({
    orderBy: {
      harvestDate: 'desc'
    },
    include: {
      land: {
        select: {
          landName: true,
          mandor: {
            select: {
              fullName: true
            }
          }
        }
      }
    }
  });

  return (
    <PageContainer>
      <PageHeader
        title="Analitik"
        description="Pantau tren produksi dan rincian hasil panen dari seluruh lahan."
        icon={ChartNoAxesCombined}
      />

      <div className="grid grid-cols-1 gap-6">
        <GlobalProductionChart data={harvests} />
        <GlobalProductionTable data={harvests} />
      </div>
    </PageContainer>
  )
}
