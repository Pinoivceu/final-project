"use client"

import { useEffect, useRef, useState } from "react"
import { CheckCircle2, LoaderCircle, LocateFixed } from "lucide-react"

import { Button } from "@/components/ui/button"

type LocationStatus = "idle" | "locating" | "success" | "error"

export function PlantLocationPicker({
  onLocation,
}: {
  onLocation: (lat: string, lng: string) => void
}) {
  const [status, setStatus] = useState<LocationStatus>("idle")
  const [message, setMessage] = useState("")
  const requestId = useRef(0)

  useEffect(() => {
    return () => {
      requestId.current += 1
    }
  }, [])

  function locatePlant() {
    if (!window.isSecureContext) {
      setStatus("error")
      setMessage("Lokasi perangkat memerlukan HTTPS atau localhost.")
      return
    }
    if (!navigator.geolocation) {
      setStatus("error")
      setMessage("Browser ini tidak mendukung lokasi perangkat. Isi koordinat manual.")
      return
    }

    const currentRequest = ++requestId.current
    setStatus("locating")
    setMessage("Mengambil lokasi perangkat...")

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId.current !== currentRequest) return

        onLocation(
          position.coords.latitude.toFixed(6),
          position.coords.longitude.toFixed(6)
        )
        setStatus("success")
        setMessage(
          `Lokasi diperoleh. Akurasi sekitar ±${Math.round(position.coords.accuracy).toLocaleString("id-ID")} m.`
        )
      },
      (error) => {
        if (requestId.current !== currentRequest) return

        setStatus("error")
        setMessage(
          error.code === error.PERMISSION_DENIED
            ? "Izin lokasi ditolak. Isi koordinat manual atau izinkan lokasi pada pengaturan situs."
            : error.code === error.TIMEOUT
              ? "Waktu pengambilan lokasi habis. Coba lagi atau isi koordinat manual."
              : "Lokasi perangkat tidak tersedia. Isi koordinat manual."
        )
      },
      {
        enableHighAccuracy: true,
        timeout: 30_000,
        maximumAge: 0,
      }
    )
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="secondary"
        className="w-full gap-2"
        disabled={status === "locating"}
        onClick={locatePlant}
      >
        {status === "locating" ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : status === "success" ? (
          <CheckCircle2 className="size-4 text-success" />
        ) : (
          <LocateFixed className="size-4" />
        )}
        {status === "locating" ? "Mengambil lokasi..." : "Gunakan lokasi saat ini"}
      </Button>
      {message && (
        <p
          role={status === "error" ? "alert" : "status"}
          className={
            status === "error"
              ? "text-xs leading-5 text-destructive"
              : status === "success"
                ? "text-xs leading-5 text-success"
                : "text-xs leading-5 text-muted-foreground"
          }
        >
          {message}
        </p>
      )}
    </div>
  )
}
