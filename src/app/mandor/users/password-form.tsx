"use client"

import { useForm, Controller } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { toast } from "sonner"
import { KeyRound } from "lucide-react"
import { changePassword } from "./action"

type PasswordValues = {
    currentPassword: string
    newPassword: string
    confirmPassword: string
}

export function PasswordForm() {
    const form = useForm<PasswordValues>({
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    })

    const onSubmit = async (values: PasswordValues) => {
        if (values.newPassword !== values.confirmPassword) {
            form.setError("confirmPassword", { type: "manual", message: "Kata sandi baru tidak cocok." })
            return
        }

        await toast.promise(changePassword(values), {
            loading: "Mengubah password...",
            success: () => {
                form.reset()
                return "Kata sandi berhasil diubah."
            },
            error: (err) => err.message,
        })
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FieldGroup className="flex flex-col gap-4">

                <Controller
                    name="currentPassword"
                    control={form.control}
                    rules={{ required: "Kata sandi saat ini wajib diisi" }}
                    render={({ field, fieldState }) => (
                        <Field>
                            <FieldLabel htmlFor="current-password">Kata sandi saat ini</FieldLabel>
                            <Input {...field} id="current-password" type="password" placeholder="Masukkan kata sandi saat ini" />
                            {fieldState.error && (
                                <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>
                            )}
                        </Field>
                    )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Controller
                        name="newPassword"
                        control={form.control}
                        rules={{ 
                            required: "Kata sandi baru wajib diisi",
                            minLength: { value: 8, message: "Kata sandi minimal 8 karakter" }
                        }}
                        render={({ field, fieldState }) => (
                            <Field>
                            <FieldLabel htmlFor="new-password">Kata sandi baru</FieldLabel>
                            <Input {...field} id="new-password" type="password" placeholder="Minimal 8 karakter" />
                                {fieldState.error && (
                                    <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="confirmPassword"
                        control={form.control}
                        rules={{ required: "Konfirmasi kata sandi wajib diisi" }}
                        render={({ field, fieldState }) => (
                            <Field>
                            <FieldLabel htmlFor="confirm-password">Konfirmasi kata sandi baru</FieldLabel>
                            <Input {...field} id="confirm-password" type="password" placeholder="Ulangi kata sandi baru" />
                                {fieldState.error && (
                                    <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>
                                )}
                            </Field>
                        )}
                    />
                </div>

            </FieldGroup>

            <div className="flex justify-end pt-2">
                <Button type="submit" className="gap-2" disabled={form.formState.isSubmitting}>
                    <KeyRound className="size-4" /> {form.formState.isSubmitting ? "Menyimpan..." : "Ubah kata sandi"}
                </Button>
            </div>
        </form>
    )
}
