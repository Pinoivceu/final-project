import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { requireOwnerPage } from "@/lib/authz"

export default async function Layout({ children }: { children: React.ReactNode }) {
    await requireOwnerPage()

    return (
        <SidebarProvider>
            <AppSidebar />
            <main className="flex-1 overflow-y-auto min-h-screen bg-background">
                {children}
            </main>
        </SidebarProvider>
    )
}
