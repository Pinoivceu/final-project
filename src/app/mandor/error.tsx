"use client"

import { Button } from "@/components/ui/button"
import { CircleAlert } from "lucide-react"

export default function MandorError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <CircleAlert className="size-6" />
      </div>
      <div>
        <h1 className="text-xl font-semibold">Halaman tidak dapat dimuat</h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          Data gagal diambil. Periksa koneksi Anda lalu coba kembali.
        </p>
      </div>
      <Button onClick={reset}>Coba lagi</Button>
    </div>
  )
}
