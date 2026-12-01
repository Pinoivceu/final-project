import type { ComponentType } from "react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type StatusTone = "neutral" | "info" | "warning" | "success" | "danger"

const toneClasses: Record<StatusTone, string> = {
  neutral: "border-border bg-muted text-muted-foreground",
  info: "border-info/25 bg-info/10 text-info",
  warning: "border-warning/25 bg-warning/10 text-warning",
  success: "border-success/25 bg-success/10 text-success",
  danger: "border-destructive/25 bg-destructive/10 text-destructive",
}

export function StatusBadge({
  tone,
  children,
  className,
  icon: Icon,
}: {
  tone: StatusTone
  children: React.ReactNode
  className?: string
  icon?: ComponentType<{ className?: string }>
}) {
  return (
    <Badge variant="outline" className={cn("gap-1.5", toneClasses[tone], className)}>
      {Icon && <Icon className="size-3" />}
      {children}
    </Badge>
  )
}

export const taskStatusMeta: Record<
  string,
  { label: string; tone: StatusTone }
> = {
  pending: { label: "Menunggu", tone: "neutral" },
  in_progress: { label: "Dikerjakan", tone: "info" },
  on_approval: { label: "Menunggu persetujuan", tone: "warning" },
  rejected_by_mandor: { label: "Ditolak mandor", tone: "danger" },
  completed: { label: "Selesai", tone: "success" },
}

export const userStatusMeta: Record<string, { label: string; tone: StatusTone }> = {
  active: { label: "Aktif", tone: "success" },
  inactive: { label: "Tidak aktif", tone: "neutral" },
}

export function plantStatusMeta(status: string) {
  return status === "active"
    ? { label: "Aktif", tone: "success" as const }
    : { label: "Tidak aktif", tone: "neutral" as const }
}
