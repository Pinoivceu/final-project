import { RoleShell } from "@/components/role-shell"
import { requireOwnerPage } from "@/lib/authz"

export default async function Layout({ children }: { children: React.ReactNode }) {
    await requireOwnerPage()

    return (
        <RoleShell role="owner">
            {children}
        </RoleShell>
    )
}
