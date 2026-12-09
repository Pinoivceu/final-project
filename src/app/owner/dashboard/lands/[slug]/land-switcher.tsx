"use client"

import { useRouter } from "next/navigation"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function LandSwitcher({
  lands,
  currentLandId,
}: {
  lands: Array<{ id: string; landName: string }>
  currentLandId: string
}) {
  const router = useRouter()

  return (
    <Select
      value={currentLandId}
      onValueChange={(value) => {
        if (value && value !== currentLandId) {
          router.push(`/owner/dashboard/lands/${value}`)
        }
      }}
    >
      <SelectTrigger
        aria-label="Pilih lahan yang dikelola"
        className="h-auto min-h-10 w-full max-w-xl justify-between border-0 bg-transparent px-0 py-0 text-2xl font-semibold leading-tight tracking-[-0.02em] shadow-none hover:bg-accent/40 focus-visible:ring-2 sm:text-3xl"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start">
        {lands.map((land) => (
          <SelectItem key={land.id} value={land.id}>
            {land.landName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
