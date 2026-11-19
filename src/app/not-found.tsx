import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p className="text-sm text-muted-foreground">
        Data atau halaman yang Anda cari tidak tersedia.
      </p>
      <Button render={<Link href="/">Kembali ke dashboard</Link>} />
    </main>
  )
}
