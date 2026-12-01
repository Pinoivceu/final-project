"use client"

import { useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { toast } from "sonner"
import { Upload } from "lucide-react"
import { updateProfile } from "./action"
import Image from "next/image"
import type { profileSchema } from "@/lib/validation/records"
import type * as z from "zod"

type ProfileInput = z.infer<typeof profileSchema>

export function ProfileForm({ user }: {
    user: {
        fullName: string
        phoneNumber: string | null
        image: string | null
    }
}) {
    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState(user.image || "/default-avatar.png")
    const [isUploading, setIsUploading] = useState(false)
    const form = useForm({
        defaultValues: {
            fullName: user.fullName || "",
            phoneNumber: user.phoneNumber || "",
            image: user.image || "",
        },
    })

    const onSubmit = async (values: ProfileInput) => {
        const save = async () => {
            setIsUploading(true)
            let imageUrl = values.image || user.image || undefined

            if (file) {
                const uploadData = new FormData()
                uploadData.append("file", file)
                uploadData.append("category", "profiles")
                const response = await fetch("/api/upload", {
                    method: "POST",
                    body: uploadData,
                })
                const result = await response.json() as { url?: string; error?: string }
                if (!response.ok || !result.url) {
                    throw new Error(result.error || "Gagal mengunggah foto profil.")
                }
                imageUrl = result.url
            }

            const result = await updateProfile({ ...values, image: imageUrl })
            if (!result.success) throw new Error(result.error)
            return result
        }

        await toast.promise(save(), {
            loading: "Menyimpan perubahan profil...",
            success: "Profil berhasil diperbarui.",
            error: (err) => err.message,
            finally: () => setIsUploading(false),
        })
    }

    function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const selectedFile = event.target.files?.[0]
        if (!selectedFile) return
        if (selectedFile.size > 2 * 1024 * 1024) {
            toast.error("Ukuran file maksimal 2MB")
            return
        }
        setFile(selectedFile)
        setPreview(URL.createObjectURL(selectedFile))
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-6">
                    <div className="relative size-24 shrink-0 overflow-hidden rounded-full bg-muted border">
                        <Image
                            src={preview}
                            alt={`Foto profil ${user.fullName}`}
                            fill 
                            unoptimized
                            className="object-cover"
                        />
                    </div>
                    <Controller
                        name="image"
                        control={form.control}
                        render={() => (
                            <Field className="flex-1">
                                <FieldLabel htmlFor="image">Foto profil</FieldLabel>
                                <div className="flex items-center gap-2">
                                    <Input
                                        id="image"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleFileChange}
                                    />
                                    <Upload className="size-4 text-muted-foreground" />
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">JPG, PNG, atau WebP. Maksimal 2MB.</p>
                            </Field>
                        )}
                    />
                </div>

                <Controller
                    name="fullName"
                    control={form.control}
                    render={({ field }) => (
                        <Field>
                            <FieldLabel htmlFor="fullName">Nama lengkap</FieldLabel>
                            <Input {...field} id="fullName" placeholder="Masukkan nama lengkap" />
                        </Field>
                    )}
                />

                <Controller
                    name="phoneNumber"
                    control={form.control}
                    render={({ field }) => (
                        <Field>
                            <FieldLabel htmlFor="phoneNumber">Nomor telepon</FieldLabel>
                            <Input {...field} id="phoneNumber" placeholder="Contoh: 08123456789" />
                        </Field>
                    )}
                />
            </div>

            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={isUploading}>
                    {isUploading ? "Menyimpan..." : "Simpan profil"}
                </Button>
            </div>
        </form>
    )
}
