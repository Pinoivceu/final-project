import { SidebarProvider } from "@/components/ui/sidebar"
import { MandorSidebar } from "@/components/mandor-sidebar"
import { requireMandorPage } from "@/lib/authz"

export default async function Layout({ children }: { children: React.ReactNode }) {
    await requireMandorPage()

    return (
        <SidebarProvider>
            <MandorSidebar />
            <main className="flex-1 overflow-y-auto min-h-screen bg-background">
                {children}
            </main>
        </SidebarProvider>
    )
}
