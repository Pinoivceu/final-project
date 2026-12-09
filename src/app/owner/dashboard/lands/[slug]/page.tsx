import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Trees, Scale, ClipboardList, MapPin, Pencil, Plus } from "lucide-react"
import { columns } from "./column"
import { PlantsDataTable } from "./plants-table"
import prisma from "@/lib/prisma"
import TaskList from "./task-list-card"
import { getProduction, getTask } from "./action"
import { AddPlantForm, AddProductionForm, AddTaskForm } from "./form"
import { productionColumns } from "./column-production"
import { ProductionTable } from "./table-productions"
import { treatmentLogsColumns } from "./column-treatment-logs"
import { TreatmentLogsTable } from "./table-treatment-logs"
import DensityMap from "@/components/map-wrapper"
import { ProductionChart } from "./production-chart"
import EditLandForm from "./edit-land-form"
import { formatAreaDisplay } from "@/lib/definitions"
import { notFound } from "next/navigation"
import SummaryCard from "@/components/summaryCard"
import { PageContainer, PageHeader, SectionHeader } from "@/components/page"
import { FormDialog } from "@/components/form-dialog"
import { DeleteLandDialog } from "@/app/owner/maps/delete-land-dialog"
import { LandSwitcher } from "./land-switcher"

export default async function Lands({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const land = await prisma.land.findUnique({
    where: { id: slug },
    include: {
      mandor: {
        select: {
          id: true,
          fullName: true,
          image: true,
        }
      },
      treatmentLogs: {
        orderBy: { executionDate: 'desc' },
        include: {
          _count: {
            select: { documentations: true },
          },
          mandor: {
            select: {
              id: true,
              fullName: true,
              image: true,
            }
          }
        }
      },
      _count: {
        select: {
          plants: true,
          tasks: true,
          harvests: true,
          treatmentLogs: true,
        }
      }
    }
  })
  if (!land) notFound()

  const lands = await prisma.land.findMany({
    where: {
      OR: [{ isActive: true }, { id: land.id }],
    },
    orderBy: { landName: "asc" },
    select: { id: true, landName: true },
  })

  // Fetch all mandors for the edit form dropdown
  const mandors = await prisma.user.findMany({
    where: { 
      role: 'mandor', 
      status: 'active',
      OR: [
        { lands: { none: {} } },
        { id: land?.mandorId } // Allow the currently assigned mandor
      ]
    },
    select: { id: true, fullName: true }
  });

  const Plants = await prisma.plant.findMany({ where: { landId: slug } })
  const production = await getProduction(slug)
  const task = await getTask(slug)

  // Calculations for Summary Cards
  const activePlantsCount = Plants.filter(p => p.status === 'active').length;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const totalProductionThisMonth = production.harvest?.filter((h) => {
    const d = new Date(h.harvestDate);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).reduce((sum, h) => sum + h.totalWeight, 0) || 0;

  const AprrovalTasksCount = task.tasks?.filter((t) => t.status === 'on_approval').length || 0;

  return (
    <PageContainer>
      <PageHeader
        title={<LandSwitcher lands={lands} currentLandId={land.id} />}
        description={`Alamat: ${land.locationAddress || "belum diisi"}. Mandor: ${land.mandor?.fullName ?? "belum ditentukan"}.`}
        breadcrumbs={[
          { label: "Ringkasan", href: "/owner/dashboard" },
          { label: land.landName },
        ]}
        icon={MapPin}
        actions={
          <>
            <FormDialog
              triggerLabel="Edit lahan"
              title="Edit lahan"
              description="Perbarui informasi utama dan foto sampul lahan."
              icon={<Pencil className="size-4" />}
              className="sm:max-w-lg"
            >
              <EditLandForm
                land={{
                  id: land.id,
                  landName: land.landName,
                  areaSize: land.areaSize,
                  locationAddress: land.locationAddress,
                  mandorId: land.mandorId,
                  image: land.image,
                }}
                mandors={mandors}
              />
            </FormDialog>
            <DeleteLandDialog
              land={{
                id: land.id,
                name: land.landName,
                totalPlantCount: land._count.plants,
                harvestCount: land._count.harvests,
                taskCount: land._count.tasks,
                treatmentLogCount: land._count.treatmentLogs,
                documentationCount: land.treatmentLogs.reduce(
                  (total, treatmentLog) =>
                    total + treatmentLog._count.documentations,
                  0
                ),
              }}
              redirectTo="/owner/dashboard"
            />
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total luas lahan" value={formatAreaDisplay(land.areaSize)} icon={MapPin} />
        <SummaryCard label="Tanaman aktif" value={activePlantsCount.toLocaleString("id-ID")} unit="pohon" icon={Trees} />
        <SummaryCard label="Panen bulan ini" value={totalProductionThisMonth.toLocaleString("id-ID")} unit="Kg" icon={Scale} />
        <SummaryCard label="Menunggu persetujuan" value={AprrovalTasksCount} unit="tugas" icon={ClipboardList} />
      </div>

      <Tabs defaultValue="task" className="w-full flex-col">
        <TabsList variant="line" className="w-full justify-start overflow-x-auto border-b">
          <TabsTrigger value="task" className="flex-none px-3 py-2">Tugas</TabsTrigger>
          <TabsTrigger value="plants" className="flex-none px-3 py-2">Tanaman</TabsTrigger>
          <TabsTrigger value="production" className="flex-none px-3 py-2">Produksi</TabsTrigger>
          <TabsTrigger value="logs" className="flex-none px-3 py-2">Perawatan</TabsTrigger>
        </TabsList>

        <TabsContent value="task" className="mt-6 w-full">
          <div className="flex flex-col gap-5 rounded-xl bg-card p-4 ring-1 ring-border sm:p-6">
            <SectionHeader
              title="Tugas lahan"
              description="Buat, pantau, dan setujui pekerjaan mandor."
              actions={
                <FormDialog triggerLabel="Tambah tugas" title="Tambah tugas" description="Buat pekerjaan baru untuk mandor di lahan ini." icon={<Plus className="size-4" />}>
                  <AddTaskForm landId={slug} />
                </FormDialog>
              }
            />
            <TaskList task={task} ></TaskList>
          </div>
        </TabsContent>

        <TabsContent value="plants" className="mt-6 w-full">
          <div className="flex flex-col gap-5 rounded-xl bg-card p-4 ring-1 ring-border sm:p-6">
            <SectionHeader
              title="Tanaman"
              description="Lihat distribusi dan daftar tanaman pada lahan."
              actions={
                <FormDialog triggerLabel="Tambah tanaman" title="Tambah tanaman" description="Daftarkan tanaman baru ke lahan ini." icon={<Plus className="size-4" />}>
                  <AddPlantForm landId={slug} />
                </FormDialog>
              }
            />
            <DensityMap plants={Plants.filter((p) => p.status === 'active')} land={land} />
            <PlantsDataTable columns={columns} data={Plants} />
          </div>
        </TabsContent>

        <TabsContent value="production" className="mt-6 w-full">
          <div className="flex flex-col gap-5 rounded-xl bg-card p-4 ring-1 ring-border sm:p-6">
            <SectionHeader
              title="Produksi"
              description="Pantau tren dan riwayat hasil panen lahan."
              actions={
                <FormDialog triggerLabel="Catat panen" title="Catat hasil panen" description="Masukkan berat dan tanggal hasil panen." icon={<Plus className="size-4" />}>
                  <AddProductionForm landId={slug} />
                </FormDialog>
              }
            />
            {production.harvest && <ProductionChart data={production.harvest} />}
            <ProductionTable columns={productionColumns} data={production.harvest ?? []} />
          </div>
        </TabsContent>

        <TabsContent value="logs" className="mt-6 w-full">
          <div className="flex flex-col gap-5 rounded-xl bg-card p-4 ring-1 ring-border sm:p-6">
            <SectionHeader
              title="Riwayat perawatan"
              description="Catatan perawatan yang sudah dilakukan pada lahan ini."
            />
            <TreatmentLogsTable columns={treatmentLogsColumns} data={land.treatmentLogs} />
          </div>
        </TabsContent>

      </Tabs >
    </PageContainer>
  )
}
