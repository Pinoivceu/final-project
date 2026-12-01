import Link from "next/link"

import { Button } from "@/components/ui/button"
import { MapPinOff } from "lucide-react"

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-svh flex-col items-center justify-center gap-5 bg-background p-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <MapPinOff className="size-6" />
      </div>
      <div>
        <h1 className="text-2xl font-semibold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Alamat ini tidak tersedia atau sudah dipindahkan.
        </p>
      </div>
      <Button nativeButton={false} render={<Link href="/">Kembali ke ringkasan</Link>} />
    </main>
  )
}
