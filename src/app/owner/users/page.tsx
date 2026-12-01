import { DataTableUsers } from "./users-table";
import { columns } from "./column"
import prisma from "@/lib/prisma";
import { UserAddForm } from "./user-add-form";
import { PageContainer, PageHeader } from "@/components/page";
import { Plus, Users } from "lucide-react";
import { FormDialog } from "@/components/form-dialog";

export default async function UserPage() {

    const users = await prisma.user.findMany({
        select: {
            id: true,
            fullName: true,
            image: true,
            phoneNumber: true,
            role: true,
            status: true,
        },
        orderBy: { fullName: "asc" },
    })


    return (
        <PageContainer>
            <PageHeader
                title="Pengguna"
                description="Kelola akun pemilik dan mandor yang dapat mengakses AgriManage."
                icon={Users}
                actions={
                    <FormDialog
                        triggerLabel="Tambah pengguna"
                        title="Tambah pengguna baru"
                        description="Buat akun pemilik atau mandor dengan kata sandi awal."
                        icon={<Plus className="size-4" />}
                    >
                        <UserAddForm />
                    </FormDialog>
                }
            />
            <div className="rounded-xl bg-card p-4 ring-1 ring-border sm:p-5">
                <DataTableUsers columns={columns} data={users} />
            </div>

        </PageContainer>
    )
}
