import prisma from "@/lib/prisma"
import { cookies } from "next/headers"
import { decrypt } from "@/lib/session"
import { ProfileForm } from "./profile-form"
import { UserCircle } from "lucide-react"
import { PageContainer, PageHeader } from "@/components/page"

export default async function ProfilePage() {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("session")?.value
    const payload = await decrypt(sessionToken)
    
    if (!payload?.userId) {
        return <div>Sesi tidak valid. Silakan login kembali.</div>
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.userId as string },
        select: {
            id: true,
            fullName: true,
            phoneNumber: true,
            image: true,
        },
    })

    if (!user) {
        return <div>Pengguna tidak ditemukan.</div>
    }

    return (
        <PageContainer className="max-w-4xl">
            <PageHeader
                title="Profil pengguna"
                description="Kelola informasi profil dan foto akun Anda."
                icon={UserCircle}
            />
            
            <div className="max-w-2xl rounded-xl bg-card p-5 ring-1 ring-border sm:p-6">
                <ProfileForm user={user} />
            </div>
        </PageContainer>
    )
}
