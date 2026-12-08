"use client"

import { useForm, Controller } from "react-hook-form"
import { createHarvest, createPlant, createTask, updateTask } from "./action" // Pastikan action ini sudah dibuat
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DialogClose } from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { ClipboardList, NotebookPen, Save, Scale } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Sprout, MapPin } from "lucide-react"
import type { TaskRow } from "@/lib/types"
import { useFormDialog } from "@/components/form-dialog"
import { PlantLocationPicker } from "@/components/plant-location-picker"
import { getCoordinatePairError } from "@/lib/plant-location"

type TaskFormValues = {
  id?: number
  title: string
  description: string
  activityType: string
  dueDate: string
  status?: string
  landId?: string
}

type PlantFormValues = {
  variety: string
  lat: string
  lng: string
  landId?: string
}

type HarvestFormValues = {
  totalWeight: string
  landId?: string
  harvestDate: string
  variety: string
  notes: string
}

export function AddTaskForm({ landId }: { landId: string }) {
  const { close } = useFormDialog()

  const form = useForm<TaskFormValues>({
    defaultValues: {
      title: "",
      description: "",
      activityType: "",
      landId: landId,
      dueDate: "", // Bisa menggunakan input date standar atau Popover Calendar
    },
  })

  const onSubmit = async (values: TaskFormValues) => {
    await toast.promise(createTask(values), {
      loading: "Membuat tugas baru...",
      success: () => {
        form.reset()
        close()
        return "Tugas berhasil ditambahkan!"
      },
      error: (err) => {
        return err.message || "Terjadi kesalahan saat menyimpan tugas";
      },
    })
  }

  return (
    <form id="add-task-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup className="flex flex-col gap-4">

        {/* Judul Tugas */}
        <Controller
          name="title"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="title">Judul tugas</FieldLabel>
              <Input {...field} id="title" placeholder="Contoh: Pemupukan NPK" />
            </Field>
          )}
        />

        {/* Tipe Aktivitas */}
        <Controller
          name="activityType"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="activityType">Jenis aktivitas</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value ?? ""}>
                <SelectTrigger id="activityType">
                  <SelectValue placeholder="Pilih jenis pekerjaan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pemupukan">Pemupukan</SelectItem>
                  <SelectItem value="Pemangkasan">Pemangkasan</SelectItem>
                  <SelectItem value="Penyemprotan">Penyemprotan</SelectItem>
                  <SelectItem value="Panen">Panen</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        {/* Batas Waktu (Due Date) */}
        <Controller
          name="dueDate"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="dueDate">Batas waktu</FieldLabel>
              <div className="relative">
                <Input {...field} id="dueDate" type="date" className="block w-full" />
              </div>
            </Field>
          )}
        />

        {/* Deskripsi */}
        <Controller
          name="description"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="description">Instruksi atau deskripsi</FieldLabel>
              <Textarea
                {...field}
                id="description"
                placeholder="Detail instruksi untuk mandor..."
                className="min-h-25"
              />
            </Field>
          )}
        />

      </FieldGroup>

      <div className="flex justify-end pt-4 gap-2">
        <DialogClose render={<Button variant="outline" type="button">Batal</Button>} />

        <Button type="submit" className="gap-2">
          <ClipboardList className="size-4" />
          Tugaskan Sekarang
        </Button>
      </div>
    </form>
  )
}

export function AddPlantForm({ landId }: { landId: string }) {
  const { close } = useFormDialog()

  const form = useForm<PlantFormValues>({
    defaultValues: {
      variety: "",
      lat: "", // Input sementara untuk koordinat
      lng: "", // Input sementara untuk koordinat
      landId: landId,
    },
  })

  const onSubmit = async (values: PlantFormValues) => {
    const coordinate =
      values.lat && values.lng
        ? { lat: values.lat, lng: values.lng }
        : undefined
    const payload = {
      variety: values.variety,
      landId: values.landId,
      ...(coordinate ? { locationCoordinate: coordinate } : {}),
    }

    await toast.promise(createPlant(payload), {
      loading: "Menanam tanaman baru...",
      success: () => {
        form.reset()
        close()
        return "Tanaman berhasil ditambahkan ke lahan!"
      },
      error: (err) => {
        return err.message || "Terjadi kesalahan saat menyimpan data tanaman";
      },
    })
  }

  return (
    <form id="add-plant-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup className="flex flex-col gap-4">

        {/* Varietas Tanaman */}
        <Controller
          name="variety"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="variety">Varietas tanaman</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value ?? ""}>
                <SelectTrigger id="variety">
                  <SelectValue placeholder="Pilih varietas tanaman" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Arabica">Arabica</SelectItem>
                  <SelectItem value="Robusta">Robusta</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        {/* Koordinat Lokasi */}
        <PlantLocationPicker
          onLocation={(lat, lng) => {
            form.setValue("lat", lat, { shouldDirty: true, shouldValidate: true })
            form.setValue("lng", lng, { shouldDirty: true, shouldValidate: true })
          }}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            name="lat"
            control={form.control}
            rules={{
              validate: (value) =>
                getCoordinatePairError(value, form.getValues("lng")) ?? true,
            }}
            render={({ field, fieldState }) => (
              <Field>
                <FieldLabel htmlFor="lat">Latitude</FieldLabel>
                <div className="relative">
                  <Input {...field} id="lat" type="number" step="any" placeholder="-3.1234" />
                  <MapPin className="absolute right-3 top-2.5 size-4 text-muted-foreground" />
                </div>
                {fieldState.error && (
                  <p className="text-xs text-destructive">{fieldState.error.message}</p>
                )}
              </Field>
            )}
          />

          <Controller
            name="lng"
            control={form.control}
            rules={{
              validate: (value) =>
                getCoordinatePairError(form.getValues("lat"), value) ?? true,
            }}
            render={({ field, fieldState }) => (
              <Field>
                <FieldLabel htmlFor="lng">Longitude</FieldLabel>
                <div className="relative">
                  <Input {...field} id="lng" type="number" step="any" placeholder="102.5678" />
                  <MapPin className="absolute right-3 top-2.5 size-4 text-muted-foreground" />
                </div>
                {fieldState.error && (
                  <p className="text-xs text-destructive">{fieldState.error.message}</p>
                )}
              </Field>
            )}
          />
        </div>

        <p className="text-xs leading-5 text-muted-foreground">
          Koordinat bersifat opsional dan membantu pemetaan tanaman.
        </p>

      </FieldGroup>

      <div className="flex justify-end pt-4 gap-2">
        <DialogClose render={<Button variant="outline" type="button">Batal</Button>
        }>
        </DialogClose>

        <Button type="submit" className="gap-2">
          <Sprout className="size-4" />
          Tambah Tanaman
        </Button>
      </div>
    </form>
  )
}

export function AddProductionForm({ landId }: { landId: string }) {
  const { close } = useFormDialog()

  const form = useForm<HarvestFormValues>({
    defaultValues: {
      totalWeight: "",
      harvestDate: new Date().toISOString().split("T")[0],
      variety: "",
      notes: "", // Field baru untuk catatan
      landId: landId,
    },
  })

  const onSubmit = async (values: HarvestFormValues) => {
    const payload = {
      ...values,
      totalWeight: parseFloat(values.totalWeight),
      harvestDate: values.harvestDate ? new Date(values.harvestDate) : new Date(),
    }

    await toast.promise(createHarvest(payload), {
      loading: "Mencatat hasil panen...",
      success: () => {
        form.reset()
        close()
        return "Data produksi berhasil dicatat!"
      },
      error: (err) => {
        return err.message || "Gagal mencatat hasil produksi";
      },
    })


  }

  return (
    <form id="add-production-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup className="flex flex-col gap-5">

        {/* Input Berat */}
        <Controller
          name="totalWeight"
          control={form.control}
          rules={{ required: "Berat wajib diisi" }}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="totalWeight">Total hasil panen (Kg)</FieldLabel>
              <div className="relative">
                <Input
                  {...field}
                  id="totalWeight"
                  type="number"
                  step="0.01"
                  placeholder="Contoh: 25.5"
                  className="pl-10"
                />
                <Scale className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                <div className="absolute right-3 top-2 text-sm font-medium text-muted-foreground">
                  Kg
                </div>
              </div>
            </Field>
          )}
        />

        {/* Tanggal */}
        <Controller
            name="harvestDate"
            control={form.control}
            rules={{ required: "Tanggal wajib diisi" }}
            render={({ field }) => (
                <Field>
                    <FieldLabel htmlFor="harvestDate">Tanggal panen</FieldLabel>
                    <Input {...field} id="harvestDate" type="date" />
                </Field>
            )}
        />

        {/* Varietas */}
        <Controller
            name="variety"
            control={form.control}
            render={({ field }) => (
                <Field>
                    <FieldLabel htmlFor="variety">Varietas (opsional)</FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                        <SelectTrigger id="variety">
                            <SelectValue placeholder="Pilih varietas (opsional)" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Arabica">Arabica</SelectItem>
                            <SelectItem value="Robusta">Robusta</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>
            )}
        />

        {/* Input Catatan (Notes) */}
        <Controller
          name="notes"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="notes">Catatan produksi (opsional)</FieldLabel>
              <div className="relative">
                <Textarea
                  {...field}
                  id="notes"
                  placeholder="Contoh: Kualitas buah sangat baik, cuaca cerah saat panen..."
                  className="min-h-25 pt-3"
                />
              </div>
            </Field>
          )}
        />

      </FieldGroup>

      <div className="flex justify-end pt-4 gap-2">
        <DialogClose render={<Button variant="outline" type="button">Batal</Button>
        }>
        </DialogClose>

        <Button type="submit" className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
          <NotebookPen className="size-4" />
          Simpan Produksi
        </Button>
      </div>
    </form>
  )
}


export function EditTaskForm({ task, onSuccess }: { task: TaskRow; onSuccess: () => void }) {
  const form = useForm<TaskFormValues>({
    defaultValues: {
      id: task.id,
      title: task.title,
      description: task.description || "",
      activityType: task.activityType,
      status: task.status,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : "",
    },
  })

  const onSubmit = async (values: TaskFormValues) => {
    await toast.promise(updateTask(values), {
      loading: "Memperbarui tugas...",
      success: () => {
        onSuccess();
        return "Tugas berhasil diperbarui!";
      },
      error: (err) => err.message || "Gagal memperbarui tugas",
    })
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <FieldGroup className="flex flex-col gap-4">

        {/* Judul */}
        <Controller
          name="title"
          control={form.control}
          rules={{ required: "Judul wajib diisi" }}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="edit-task-title">Judul tugas</FieldLabel>
              <Input {...field} id="edit-task-title" />
            </Field>
          )}
        />

        {/* Tipe & Status dalam satu baris */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            name="activityType"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="edit-task-activity">Jenis aktivitas</FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="edit-task-activity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pemupukan">Pemupukan</SelectItem>
                    <SelectItem value="Pemangkasan">Pemangkasan</SelectItem>
                    <SelectItem value="Penyemprotan">Penyemprotan</SelectItem>
                    <SelectItem value="Panen">Panen</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <Controller
            name="status"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="edit-task-status">Status</FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="edit-task-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Menunggu</SelectItem>
                    <SelectItem value="in_progress">Dikerjakan</SelectItem>
                    <SelectItem value="on_approval">Menunggu persetujuan</SelectItem>
                    <SelectItem value="rejected_by_mandor">Ditolak mandor</SelectItem>
                    <SelectItem value="completed">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
        </div>

        {/* Tanggal */}
        <Controller
          name="dueDate"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="edit-task-due-date">Batas waktu</FieldLabel>
              <Input {...field} id="edit-task-due-date" type="date" />
            </Field>
          )}
        />

        {/* Deskripsi */}
        <Controller
          name="description"
          control={form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="edit-task-description">Deskripsi</FieldLabel>
              <Textarea {...field} id="edit-task-description" rows={3} placeholder="Instruksi tugas..." />
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="submit" className="w-full gap-2 bg-primary">
          <Save className="size-4" />
          Simpan perubahan
        </Button>
      </div>
    </form>
  )
}
