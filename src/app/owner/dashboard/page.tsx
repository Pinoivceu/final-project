import SummaryCard from "@/components/summaryCard";
import FieldsCard from "@/app/owner/dashboard/fields-card";
import { LahanAddForm } from "./add-land-fom";
import { formatAreaDisplay } from "@/lib/definitions";
import prisma from "@/lib/prisma";
import { WorkflowGuide, type WorkflowStep } from "@/components/workflow-guide";
import { PageContainer, PageHeader, SectionHeader } from "@/components/page";
import { ChartNoAxesCombined, Map, Plus, Scale, Sprout, Trees, TrendingDown, TrendingUp } from "lucide-react";
import { FormDialog } from "@/components/form-dialog";

export default async function OwnerHome() {

  const fieldData = await prisma.land.findMany({
    include: {
      mandor: {
        select: {
          fullName: true
        }
      }
    },
    orderBy: [
      { isActive: 'desc' },
      { createdAt: 'desc' }
    ]
  })
  


const mandors = await prisma.user.findMany({
    where: {
      role: "mandor",
      status: "active",
      lands: { none: {} } // Only mandors without assigned lands
    },
    select: {
      id: true,
      fullName: true,
    }
  })

  const totalArea = fieldData.filter(f => f.isActive).reduce((sum, f) => sum + f.areaSize, 0);
  const totalAreaHa = totalArea / 10000;
  
  const today = new Date();
  const currentYear = today.getFullYear();
  const lastYear = currentYear - 1;
  const twoYearsAgo = currentYear - 2;

  const yearRange = (year: number) => ({
    gte: new Date(`${year}-01-01T00:00:00.000Z`),
    lt: new Date(`${year + 1}-01-01T00:00:00.000Z`),
  })

  const [
    activePlantsCount,
    thisYearHarvest,
    lastYearHarvest,
    twoYearsAgoHarvest,
    totalTaskCount,
    approvalTaskCount,
    reviewTask,
  ] =
    await Promise.all([
      prisma.plant.count({ where: { status: "active" } }),
      prisma.harvest.aggregate({
        where: { harvestDate: yearRange(currentYear) },
        _sum: { totalWeight: true },
      }),
      prisma.harvest.aggregate({
        where: { harvestDate: yearRange(lastYear) },
        _sum: { totalWeight: true },
      }),
      prisma.harvest.aggregate({
        where: { harvestDate: yearRange(twoYearsAgo) },
        _sum: { totalWeight: true },
      }),
      prisma.task.count(),
      prisma.task.count({ where: { status: "on_approval" } }),
      prisma.task.findFirst({
        where: { status: "on_approval" },
        select: { landId: true },
        orderBy: { updatedAt: "asc" },
      }),
    ])

  const totalProductionThisYear = thisYearHarvest._sum.totalWeight ?? 0;
  const totalProductionLastYear = lastYearHarvest._sum.totalWeight ?? 0;
  const totalProductionTwoYearsAgo = twoYearsAgoHarvest._sum.totalWeight ?? 0;

  const plantDensity = totalAreaHa > 0 ? (activePlantsCount / totalAreaHa).toFixed(0) : "0";

  // If we are not in December, the current year is incomplete.
  // Comparing incomplete year data creates an artificial drop.
  const isYearEnded = today.getMonth() === 11;

  const growthCurrent = isYearEnded ? totalProductionThisYear : totalProductionLastYear;
  const growthPrevious = isYearEnded ? totalProductionLastYear : totalProductionTwoYearsAgo;

  let productionGrowth = 0;
  if (growthPrevious > 0) {
    productionGrowth = ((growthCurrent - growthPrevious) / growthPrevious) * 100;
  } else if (growthCurrent > 0) {
    productionGrowth = 100;
  }
  
  const productionGrowthText = productionGrowth > 0 ? `+${productionGrowth.toFixed(1)}%` : `${productionGrowth.toFixed(1)}%`;
  const growthLabel = isYearEnded 
    ? `Pertumbuhan (${lastYear}-${currentYear})`
    : `Pertumbuhan (${twoYearsAgo}-${lastYear})`;

  const productivityProduction = isYearEnded ? totalProductionThisYear : totalProductionLastYear;
  const productivityLabel = isYearEnded 
    ? `Produktivitas (${currentYear})`
    : `Produktivitas (${lastYear})`;

  const avgProductivity = activePlantsCount > 0 
    ? (productivityProduction / activePlantsCount).toFixed(2) 
    : "0";

  const [totalAreaValue, totalAreaUnit] = formatAreaDisplay(totalArea).split(" ");

  const dynamicStats = [
    { id: 1, label: "Total luas lahan", value: totalAreaValue, unit: totalAreaUnit, icon: Map },
    { id: 2, label: "Tanaman aktif", value: activePlantsCount.toLocaleString("id-ID"), unit: "pohon", icon: Trees },
    { id: 3, label: `Panen ${currentYear}`, value: totalProductionThisYear.toLocaleString("id-ID", { maximumFractionDigits: 1 }), unit: "Kg", icon: Scale },
    { id: 4, label: "Kepadatan lahan", value: plantDensity, unit: "pohon/ha", icon: Sprout },
    { id: 5, label: growthLabel, value: productionGrowthText, unit: "", icon: productionGrowth >= 0 ? TrendingUp : TrendingDown },
    { id: 6, label: productivityLabel, value: avgProductivity, unit: "Kg/pohon", icon: ChartNoAxesCombined },
  ];

  const firstLandHref = fieldData[0]
    ? `/owner/dashboard/lands/${fieldData[0].id}`
    : "#lahan-saya"
  const reviewHref = reviewTask
    ? `/owner/dashboard/lands/${reviewTask.landId}`
    : firstLandHref
  const ownerWorkflow: WorkflowStep[] = [
    {
      title: "Siapkan lahan",
      detail: fieldData.length > 0
        ? `${fieldData.length} lahan sudah terdaftar.`
        : "Tambahkan lahan pertama dan tentukan mandornya.",
      href: "#lahan-saya",
      action: fieldData.length > 0 ? "Lihat lahan" : "Tambah lahan",
      state: fieldData.length > 0 ? "done" : "current",
    },
    {
      title: "Buat tugas",
      detail: totalTaskCount > 0
        ? "Buka lahan untuk menambah atau mengubah tugas."
        : "Buat tugas pertama agar mandor tahu pekerjaan berikutnya.",
      href: firstLandHref,
      action: totalTaskCount > 0 ? "Kelola tugas" : "Buat tugas",
      state: fieldData.length === 0
        ? "later"
        : totalTaskCount > 0
          ? "done"
          : "current",
    },
    {
      title: "Periksa hasil",
      detail: approvalTaskCount > 0
        ? `${approvalTaskCount} tugas menunggu persetujuan.`
        : "Hasil pekerjaan mandor akan muncul di sini.",
      href: reviewHref,
      action: approvalTaskCount > 0 ? "Periksa sekarang" : "Lihat tugas",
      state: approvalTaskCount > 0
        ? "current"
        : totalTaskCount > 0
          ? "done"
          : "later",
    },
  ]

  return (
    <PageContainer>
      <PageHeader
        title="Ringkasan perkebunan"
        description="Pantau alur kerja, hasil produksi, dan kondisi seluruh lahan dari satu tempat."
      />

      <WorkflowGuide
        title="Alur kerja pemilik"
        description="Siapkan lahan, beri tugas, lalu periksa hasil kerja mandor."
        steps={ownerWorkflow}
      />

      <div id="lahan-saya" className="flex flex-col gap-4 scroll-mt-6">
        <SectionHeader
          title="Ringkasan global"
          description="Angka utama dari seluruh lahan yang Anda kelola."
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {dynamicStats.map((item) => (
            <SummaryCard key={item.id} {...item} />
          ))}
        </div>
      </div>

      {/* Fields Section */}
      <div className="flex flex-col gap-4">
        <SectionHeader
          title="Lahan saya"
          description={`${fieldData.length} lahan terdaftar`}
          actions={
            <FormDialog
              triggerLabel="Tambah lahan"
              title="Tambah lahan baru"
              description="Lengkapi data dan gambar batas lahan untuk mulai memantaunya."
              icon={<Plus className="size-4" />}
              className="sm:max-w-2xl"
            >
              <LahanAddForm mandors={mandors} />
            </FormDialog>
          }
        />

        {/* Land Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {fieldData.map((field) => (
            <FieldsCard
              id={field.id}
              key={field.id}
              image={field.image || "/default-kebun.jpg"}
              name={field.landName}
              area={formatAreaDisplay(field.areaSize)}
              foreman={field.mandor?.fullName || "No Mandor"}
              isActive={field.isActive}
            />
          ))}
        </div>
      </div>

    </PageContainer>
  )
}



