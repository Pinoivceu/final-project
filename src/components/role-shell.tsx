"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, type ComponentType, type ReactNode } from "react"
import {
  ClipboardList,
  Factory,
  LayoutGrid,
  Leaf,
  LogOut,
  Map,
  PieChart,
  Sprout,
  UserCircle,
  Users,
} from "lucide-react"

import { logout as logoutMandor } from "@/app/mandor/action"
import { logout as logoutOwner } from "@/app/owner/action"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar"

type Role = "owner" | "mandor"
type NavItem = {
  title: string
  url: string
  icon: ComponentType<{ className?: string }>
}

const ownerNav: NavItem[] = [
  { title: "Ringkasan", url: "/owner/dashboard", icon: LayoutGrid },
  { title: "Peta", url: "/owner/maps", icon: Map },
  { title: "Analitik", url: "/owner/analytics", icon: PieChart },
  { title: "Pengguna", url: "/owner/users", icon: Users },
  { title: "Profil", url: "/owner/profile", icon: UserCircle },
]

const mandorNav: NavItem[] = [
  { title: "Ringkasan", url: "/mandor/dashboard", icon: LayoutGrid },
  { title: "Tugas", url: "/mandor/tasks", icon: ClipboardList },
  { title: "Tanaman", url: "/mandor/plants", icon: Sprout },
  { title: "Produksi", url: "/mandor/production", icon: Factory },
  { title: "Profil", url: "/mandor/users", icon: UserCircle },
]

export function RoleShell({ role, children }: { role: Role; children: ReactNode }) {
  const [loggingOut, setLoggingOut] = useState(false)
  const navItems = role === "owner" ? ownerNav : mandorNav
  const roleLabel = role === "owner" ? "Portal pemilik" : "Portal mandor"

  async function handleLogout() {
    setLoggingOut(true)
    await (role === "owner" ? logoutOwner() : logoutMandor())
  }

  return (
    <SidebarProvider>
      <RoleSidebar
        navItems={navItems}
        roleLabel={roleLabel}
        loggingOut={loggingOut}
        onLogout={handleLogout}
      />
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur md:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger aria-label="Buka navigasi" />
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Leaf className="size-4" />
              </div>
              <span className="truncate text-sm font-semibold">AgriManage</span>
            </div>
          </div>
          <ThemeToggle />
        </header>
        <div
          id="main-content"
          tabIndex={-1}
          className="min-h-[calc(100svh-3.5rem)] outline-none md:min-h-svh"
        >
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function RoleSidebar({
  navItems,
  roleLabel,
  loggingOut,
  onLogout,
}: {
  navItems: NavItem[]
  roleLabel: string
  loggingOut: boolean
  onLogout: () => Promise<void>
}) {
  const pathname = usePathname()

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-3 group-data-[collapsible=icon]:p-2">
        <div className="flex items-center gap-3 overflow-hidden group-data-[collapsible=icon]:justify-center">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground group-data-[collapsible=icon]:hidden">
            <Leaf className="size-4" />
          </div>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold tracking-[-0.01em]">AgriManage</p>
            <p className="truncate text-xs text-muted-foreground">{roleLabel}</p>
          </div>
          <SidebarTrigger className="shrink-0 text-muted-foreground" />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu utama</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const active = pathname === item.url || pathname.startsWith(`${item.url}/`)
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      render={
                        <Link href={item.url}>
                          <item.icon className="size-4" />
                          <span>{item.title}</span>
                        </Link>
                      }
                    />
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
          <span className="px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
            Tampilan
          </span>
          <ThemeToggle />
        </div>
        <SidebarSeparator />
        <AlertDialog>
          <AlertDialogTrigger
            render={
              <SidebarMenuButton className="text-muted-foreground hover:text-destructive">
                <LogOut className="size-4" />
                <span>Keluar</span>
              </SidebarMenuButton>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Keluar dari AgriManage?</AlertDialogTitle>
              <AlertDialogDescription>
                Pastikan semua perubahan sudah tersimpan sebelum mengakhiri sesi.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                disabled={loggingOut}
                onClick={onLogout}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {loggingOut ? "Keluar..." : "Ya, keluar"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SidebarFooter>
    </Sidebar>
  )
}
