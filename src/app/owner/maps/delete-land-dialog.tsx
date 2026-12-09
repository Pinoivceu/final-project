"use client"

import { LoaderCircle, Trash2, TriangleAlert } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { deleteLand } from "./action"

export type DeleteLandTarget = {
  id: string
  name: string
  totalPlantCount: number
  harvestCount: number
  taskCount: number
  treatmentLogCount: number
  documentationCount: number
}

export function DeleteLandDialog({
  land,
  redirectTo = "/owner/dashboard",
}: {
  land: DeleteLandTarget
  redirectTo?: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [confirmationName, setConfirmationName] = useState("")
  const [acknowledged, setAcknowledged] = useState(false)
  const [pending, setPending] = useState(false)
  const nameMatches = confirmationName === land.name
  const canDelete = nameMatches && acknowledged && !pending

  const impact = [
    { label: "Tanaman", value: land.totalPlantCount },
    { label: "Data panen", value: land.harvestCount },
    { label: "Tugas", value: land.taskCount },
    { label: "Log perawatan", value: land.treatmentLogCount },
    { label: "Dokumentasi", value: land.documentationCount },
  ]

  function resetDialog() {
    setConfirmationName("")
    setAcknowledged(false)
    setPending(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (pending) return
    setOpen(nextOpen)
    if (!nextOpen) resetDialog()
  }

  async function handleDelete() {
    if (!canDelete) return

    setPending(true)
    try {
      const result = await deleteLand({
        landId: land.id,
        confirmationName,
        acknowledged,
      })
      if (!result.success) throw new Error(result.error)

      toast.success(`Lahan ${land.name} berhasil dihapus permanen.`)
      setOpen(false)
      resetDialog()
      router.replace(redirectTo)
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Lahan gagal dihapus."
      )
      setPending(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => setOpen(true)}
      >
        <Trash2 className="size-4" />
        Hapus lahan
      </Button>

      <AlertDialogContent className="sm:max-w-xl">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <TriangleAlert />
          </AlertDialogMedia>
          <AlertDialogTitle>Hapus lahan secara permanen?</AlertDialogTitle>
          <AlertDialogDescription className="text-pretty">
            <strong className="font-medium text-foreground">{land.name}</strong>{" "}
            beserta seluruh data terkait akan dihapus dari database. Tindakan ini
            tidak dapat dibatalkan atau dipulihkan.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-lg border border-destructive/25 bg-destructive/5 p-3">
          <p className="text-sm font-medium text-destructive">
            Data yang ikut terhapus
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
            {impact.map((item) => (
              <div key={item.label} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{item.label}</dt>
                <dd className="font-medium tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Foto lahan, bukti tugas, dan dokumentasi perawatan yang tersimpan di
            Vercel Blob juga akan dibersihkan.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={`delete-land-name-${land.id}`}>
            Ketik <span className="font-semibold">{land.name}</span> untuk
            mengonfirmasi
          </Label>
          <Input
            id={`delete-land-name-${land.id}`}
            value={confirmationName}
            onChange={(event) => setConfirmationName(event.target.value)}
            disabled={pending}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={confirmationName.length > 0 && !nameMatches}
          />
          {confirmationName.length > 0 && !nameMatches && (
            <p className="text-xs text-destructive">
              Nama harus sama persis, termasuk huruf besar, huruf kecil, dan
              spasi.
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border bg-muted/30 p-3 text-sm leading-5">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-destructive"
            checked={acknowledged}
            onChange={(event) => setAcknowledged(event.target.checked)}
            disabled={pending}
          />
          <span>
            Saya memahami bahwa seluruh riwayat lahan ini akan hilang permanen
            dan tidak dapat dipulihkan.
          </span>
        </label>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Batalkan</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            disabled={!canDelete}
            aria-busy={pending}
            onClick={handleDelete}
          >
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            {pending ? "Menghapus..." : "Hapus lahan permanen"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
