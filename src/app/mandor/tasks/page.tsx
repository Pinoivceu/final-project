import prisma from "@/lib/prisma"
import { decrypt } from "@/lib/session"
import { cookies } from "next/headers"
import { ClipboardList } from "lucide-react"
import { TaskBoard } from "./task-board"
import { CompletedTasksTable } from "./completed-tasks-table"
import { PageContainer, PageHeader, SectionHeader } from "@/components/page"

export default async function MandorTasksPage() {
    // Resolve mandorId from session
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value
    const payload = await decrypt(sessionToken)
    const mandorId = payload?.userId as string

    // Fetch all tasks for this mandor (excluding rejected tasks)
    const allTasks = await prisma.task.findMany({
        where: {
            mandorId,
            status: { not: "rejected_by_mandor" }
        },
        include: {
            land: { select: { landName: true } },
        },
        orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
    })

    // Split active vs completed
    const activeTasks = allTasks.filter((t) => t.status !== "completed")
    const completedTasks = allTasks.filter((t) => t.status === "completed")
        .sort((a, b) => {
            // Sort completed by verifiedAt or completedAt desc (most recent first)
            const aDate = a.verifiedAt ?? a.completedAt ?? a.createdAt
            const bDate = b.verifiedAt ?? b.completedAt ?? b.createdAt
            return new Date(bDate).getTime() - new Date(aDate).getTime()
        })

    const pendingCount = activeTasks.filter((t) => t.status === "pending").length
    const inProgressCount = activeTasks.filter((t) => t.status === "in_progress").length

    return (
        <PageContainer>
            <PageHeader
                title="Tugas saya"
                description={
                    pendingCount > 0
                        ? `${pendingCount} tugas menunggu dikerjakan${inProgressCount > 0 ? `, ${inProgressCount} sedang dikerjakan` : ""}.`
                        : inProgressCount > 0
                            ? `${inProgressCount} tugas sedang dikerjakan.`
                            : "Semua tugas aktif sudah ditangani."
                }
                icon={ClipboardList}
            />

            {/* Kanban Board — active tasks only */}
            <TaskBoard tasks={activeTasks} />

            {/* Activity Log — completed tasks */}
            <div className="flex flex-col gap-4">
                <SectionHeader
                    title="Log aktivitas selesai"
                    description={`${completedTasks.length} tugas tercatat`}
                />
                <CompletedTasksTable tasks={completedTasks} />
            </div>

        </PageContainer>
    )
}
