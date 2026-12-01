"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { ClipboardCheck, Leaf, MapPinned, Sprout } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { loginSchema } from "@/lib/validation/auth"
import { authenticateUser } from "./action"

export default function Login() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  })

  async function onSubmit(data: z.infer<typeof loginSchema>) {
    const result = await authenticateUser(data)
    if (result.error) {
      toast.error(result.error)
      return
    }

    toast.success("Berhasil masuk.")
    router.refresh()
    router.push(result.role === "mandor" ? "/mandor/dashboard" : "/owner/dashboard")
  }

  return (
    <main
      id="main-content"
      className="flex min-h-svh items-center justify-center bg-[url('/Background.webp')] bg-cover bg-center p-4 sm:p-6"
    >
      <div className="grid w-full max-w-6xl overflow-hidden rounded-2xl bg-card shadow-2xl ring-1 ring-black/10 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden min-h-[680px] lg:block">
          <Image
            src="/Background.webp"
            alt="Kebun kopi di lereng bukit saat pagi hari"
            fill
            priority
            sizes="55vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10231a]/95 via-[#10231a]/35 to-transparent" />
          <div className="relative flex h-full flex-col justify-between p-10 text-white">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/95 text-primary">
                <Leaf className="size-5" />
              </span>
              <span className="text-lg font-semibold tracking-[-0.01em]">AgriManage</span>
            </div>
            <div className="max-w-lg">
              <h1 className="text-4xl font-semibold leading-tight tracking-[-0.03em]">
                Kebun terlihat, pekerjaan lebih terarah.
              </h1>
              <p className="mt-4 text-base leading-7 text-white/80">
                Satu ruang kerja untuk memantau lahan, mengelola tugas mandor, dan
                memahami hasil panen kopi.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-3 text-sm text-white/85">
                <span className="flex items-center gap-2"><MapPinned className="size-4" /> Lahan</span>
                <span className="flex items-center gap-2"><ClipboardCheck className="size-4" /> Tugas</span>
                <span className="flex items-center gap-2"><Sprout className="size-4" /> Panen</span>
              </div>
            </div>
          </div>
        </section>

        <section className="flex min-h-[620px] items-center p-6 sm:p-10 lg:p-12">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Leaf className="size-5" />
              </span>
              <span className="text-lg font-semibold">AgriManage</span>
            </div>
            <div>
              <p className="text-sm font-medium text-primary">Selamat datang kembali</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em]">Masuk ke akun Anda</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Gunakan akun pemilik atau mandor yang sudah terdaftar.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
              <FieldGroup>
                <Field data-invalid={Boolean(errors.username)}>
                  <FieldLabel htmlFor="username">Nama pengguna</FieldLabel>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Masukkan nama pengguna"
                    autoComplete="username"
                    aria-invalid={Boolean(errors.username)}
                    {...register("username")}
                  />
                  {errors.username && (
                    <p role="alert" className="text-sm text-destructive">
                      {errors.username.message}
                    </p>
                  )}
                </Field>
                <Field data-invalid={Boolean(errors.password)}>
                  <FieldLabel htmlFor="password">Kata sandi</FieldLabel>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    {...register("password")}
                  />
                  {errors.password && (
                    <p role="alert" className="text-sm text-destructive">
                      {errors.password.message}
                    </p>
                  )}
                </Field>
              </FieldGroup>
              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Memeriksa akun..." : "Masuk"}
              </Button>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
