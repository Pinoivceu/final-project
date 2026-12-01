"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function FormDialog({
  triggerLabel,
  title,
  description,
  icon,
  className,
  children,
}: {
  triggerLabel: string
  title: string
  description: string
  icon?: ReactNode
  className?: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)

  return (
    <FormDialogContext.Provider value={{ close: () => setOpen(false) }}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button />}>
          {icon}
          {triggerLabel}
        </DialogTrigger>
        <DialogContent className={className}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    </FormDialogContext.Provider>
  )
}

const FormDialogContext = createContext<{ close: () => void } | null>(null)

export function useFormDialog() {
  const context = useContext(FormDialogContext)
  if (!context) {
    throw new Error("useFormDialog harus dipakai di dalam FormDialog.")
  }
  return context
}
