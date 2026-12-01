import prisma from "@/lib/prisma"
import { decrypt } from "@/lib/session"
import { cookies } from "next/headers"
import { formatAreaDisplay } from "@/lib/definitions"
import SummaryCard from "@/components/summaryCard"
import { CircleCheck, ClipboardList, Map, Package, Scale, Trees } from "lucide-react"
import { DashboardTasks } from "./dashboard-tasks"
import { PageContainer, PageHeader, SectionHeader } from "@/components/page"



export default async function MandorDashboard() {
    // Get the current mandor's userId from session
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value
    const payload = await decrypt(sessionToken)
    const mandorId = payload?.userId as string

    // Fetch mandor's profile and assigned land
    const mandor = await prisma.user.findUnique({
        where: { id: mandorId },
        select: { fullName: true, }
    })

    const land = await prisma.land.findFirst({
        where: { mandorId },
        include: {
            plants: { select: { id: true, status: true } },
            harvests: { select: { totalWeight: true, harvestDate: true } },
        }
    })

    // Fetch active (non-completed) tasks for this mandor sorted by urgency
    const tasks = await prisma.task.findMany({
        where: {
            mandorId,
            status: { notIn: ["completed", "rejected_by_mandor"] }
        },
        include: {
            land: { select: { landName: true } }
        },
        orderBy: [
            { dueDate: "asc" },
            { createdAt: "asc" }
        ],
        take: 3,
    })

    // Calculate land stats
    const activePlants = land?.plants.filter(p => p.status === "active").length ?? 0
    const totalPlants = land?.plants.length ?? 0

    const today = new Date()
    const currentYear = today.getFullYear()

    const harvestThisYear = (land?.harvests ?? [])
        .filter(h => new Date(h.harvestDate).getFullYear() === currentYear)
        .reduce((sum, h) => sum + h.totalWeight, 0)

    const totalHarvest = (land?.harvests ?? []).reduce((sum, h) => sum + h.totalWeight, 0)

    const pendingCount = tasks.filter(t => t.status === "pending").length
    const onApprovalCount = tasks.filter(t => t.status === "on_approval").length

    const summaryStats = [
        {
            id: 1,
            label: "Luas lahan",
            value: land ? formatAreaDisplay(land.areaSize) : "-",
            unit: "",
            icon: Map
        },
        {
            id: 2,
            label: "Tanaman aktif",
            value: activePlants.toLocaleString("id-ID"),
            unit: `dari ${totalPlants.toLocaleString("id-ID")} pohon`,
            icon: Trees
        },
        {
            id: 3,
            label: `Panen ${currentYear}`,
            value: harvestThisYear.toLocaleString("id-ID"),
            unit: "Kg",
            icon: Scale
        },
        {
            id: 4,
            label: "Total panen",
            value: totalHarvest.toLocaleString("id-ID"),
            unit: "Kg",
            icon: Package
        },
        {
            id: 5,
            label: "Tugas tertunda",
            value: pendingCount,
            unit: "tugas",
            icon: ClipboardList
        },
        {
            id: 6,
            label: "Menunggu persetujuan",
            value: onApprovalCount,
            unit: "tugas",
            icon: CircleCheck
        },
    ]

    // Greet based on hour
    const hour = new Date().getHours()
    const greeting =
        hour < 11 ? "Selamat Pagi" :
            hour < 15 ? "Selamat Siang" :
                hour < 18 ? "Selamat Sore" : "Selamat Malam"

    return (
        <PageContainer>
            <PageHeader
                title={mandor?.fullName ?? "Ringkasan mandor"}
                description={`${greeting}. ${land
                    ? `Anda mengelola lahan ${land.landName}.`
                    : "Belum ada lahan yang ditugaskan."}`}
            />

            {/* Summary Cards */}
            <div className="flex flex-col gap-4">
                <SectionHeader
                    title="Ringkasan lahan"
                    description="Kondisi tanaman, panen, dan tugas Anda saat ini."
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {summaryStats.map((item) => (
                        <SummaryCard key={item.id} {...item} />
                    ))}
                </div>
            </div>

            {/* Task Priority Section */}
            <div className="flex flex-col gap-4">
                <SectionHeader
                    title="Tugas mendesak"
                    description="Pekerjaan yang perlu ditangani lebih dahulu."
                />
                <DashboardTasks tasks={tasks} />
            </div>

        </PageContainer>
    )
}
