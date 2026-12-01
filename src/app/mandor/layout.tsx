import { RoleShell } from "@/components/role-shell"
import { requireMandorPage } from "@/lib/authz"

export default async function Layout({ children }: { children: React.ReactNode }) {
    await requireMandorPage()

    return (
        <RoleShell role="mandor">
            {children}
        </RoleShell>
    )
}
