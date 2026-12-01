"use client"

import * as React from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { createUser } from "./action"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { toast } from "sonner"
import { userCreateSchema } from "@/lib/validation/records"
import { useFormDialog } from "@/components/form-dialog"


export function UserAddForm() {
  const { close } = useFormDialog()
  const form = useForm<z.infer<typeof userCreateSchema>>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: {
      fullName: "",
      username: "",
      role: "mandor",
      phoneNumber: "",
      initialPassword: "",
    },
  })

  const onSubmit = async (values: z.infer<typeof userCreateSchema>) => {
      const save = async () => {
        const result = await createUser(values)
        if (!result.success) throw new Error(result.error)
        return result
      }

      await toast.promise(save(), {
        loading: "Menyimpan pengguna...",
        success: () => {
          close()
          form.reset()
          return "Pengguna berhasil disimpan."
        },
        error: (err) => err.message,
      })
  }

  return (
    <form id="add-user-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup className="flex flex-col gap-4">

        {/* Full Name */}
        <Controller
          name="fullName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={Boolean(fieldState.error)}>
              <FieldLabel htmlFor="fullName">Nama lengkap</FieldLabel>
              <Input
                {...field}
                id="fullName"
                placeholder="Masukkan nama lengkap"
                autoComplete="off"
                aria-invalid={Boolean(fieldState.error)}
              />
              {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
            </Field>
          )}
        />

        {/* Username */}
        <Controller
          name="username"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={Boolean(fieldState.error)}>
              <FieldLabel htmlFor="username">Nama pengguna</FieldLabel>
              <Input
                {...field}
                id="username"
                placeholder="Contoh: pino_01"
                autoComplete="off"
                aria-invalid={Boolean(fieldState.error)}
              />
              {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
            </Field>
          )}
        />

        {/* Role (Select) */}
        <Controller
          name="role"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="role">Peran</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value ?? ""}>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Pilih peran">
                    {field.value === "owner" ? "Pemilik" : "Mandor"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">Pemilik</SelectItem>
                  <SelectItem value="mandor">Mandor</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        {/* Phone Number */}
        <Controller
          name="phoneNumber"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={Boolean(fieldState.error)}>
              <FieldLabel htmlFor="phoneNumber">Nomor telepon</FieldLabel>
              <Input
                {...field}
                id="phoneNumber"
                placeholder="0812..."
                autoComplete="off"
                aria-invalid={Boolean(fieldState.error)}
              />
              {fieldState.error && <p className="text-sm text-destructive">{fieldState.error.message}</p>}
            </Field>
          )}
        />

        {/* Initial password */}
        <Controller
          name="initialPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={Boolean(fieldState.error)}>
              <FieldLabel htmlFor="initialPassword">Kata sandi awal</FieldLabel>
              <Input
                {...field}
                id="initialPassword"
                type="password"
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                aria-invalid={Boolean(fieldState.error)}
              />
              {fieldState.error && (
                <p className="text-sm text-destructive">{fieldState.error.message}</p>
              )}
            </Field>
          )}
        />

      </FieldGroup>

      <div className="flex justify-end border-t pt-4">
        <Button type="submit" disabled={form.formState.isSubmitting}>Simpan pengguna</Button>
      </div>
    </form>
  )
}
