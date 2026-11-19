"use client"

import { Button } from "@/components/ui/button"

export default function MandorError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Halaman gagal dimuat</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Terjadi kesalahan saat memuat data. Coba muat ulang halaman.
      </p>
      <Button onClick={reset}>Coba lagi</Button>
    </div>
  )
}
