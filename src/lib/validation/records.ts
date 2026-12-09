import * as z from "zod"

const idSchema = z.string().trim().min(1).max(100)
export const idLikeSchema = idSchema
const textSchema = (max: number) => z.string().trim().min(1).max(max)
const optionalTextSchema = (max: number) =>
  z.string().trim().max(max).optional()

const positiveNumber = z.preprocess((value) => {
  const parsed = typeof value === "string" ? Number(value) : value
  return parsed
}, z.number().finite().positive())

const coordinateSchema = z.preprocess((value) => {
  if (!value || typeof value !== "object") return value
  const coordinate = value as { lat?: unknown; lng?: unknown }
  return {
    lat: typeof coordinate.lat === "string" ? Number(coordinate.lat) : coordinate.lat,
    lng: typeof coordinate.lng === "string" ? Number(coordinate.lng) : coordinate.lng,
  }
}, z.object({
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
}))

const optionalDate = z.preprocess(
  (value) => {
    if (value === undefined || value === null || value === "") return undefined
    if (value instanceof Date) return value
    return new Date(String(value))
  },
  z.date().refine((date) => !Number.isNaN(date.getTime()), "Tanggal tidak valid.").optional()
)

const roleSchema = z.enum(["owner", "mandor"])
const activityTypeSchema = textSchema(50)
const taskStatusSchema = z.enum([
  "pending",
  "in_progress",
  "on_approval",
  "completed",
  "rejected_by_mandor",
])

export const landCreateSchema = z.object({
  nama: textSchema(120),
  mandorId: idSchema,
  polygon: z.unknown().refine(
    (value) => typeof value === "object" && value !== null,
    "Batas lahan wajib diisi."
  ),
  luas: positiveNumber,
  lokasi: optionalTextSchema(500),
  image: optionalTextSchema(2_000_000),
})

export const landUpdateSchema = z.object({
  id: idSchema,
  landName: textSchema(120),
  areaSize: positiveNumber,
  locationAddress: optionalTextSchema(500),
  mandorId: idSchema,
  image: optionalTextSchema(2_000_000),
})

export const landDeleteSchema = z.object({
  landId: idSchema,
  confirmationName: z.string().min(1).max(120),
  acknowledged: z.literal(true),
})

export const plantCreateSchema = z.object({
  variety: textSchema(80),
  landId: idSchema,
  plantedAt: optionalDate,
  coordinate: coordinateSchema.optional(),
})

export const plantUpdateSchema = plantCreateSchema.extend({
  id: z.coerce.number().int().positive(),
  status: z.enum(["active", "inactive"]),
})

export const harvestCreateSchema = z.object({
  landId: idSchema,
  totalWeight: positiveNumber,
  harvestDate: optionalDate,
  variety: optionalTextSchema(80),
  notes: optionalTextSchema(2_000),
})

export const harvestUpdateSchema = harvestCreateSchema
  .omit({ landId: true })
  .extend({ id: idSchema })

export const taskCreateSchema = z.object({
  landId: idSchema,
  title: textSchema(160),
  description: optionalTextSchema(3_000),
  activityType: activityTypeSchema,
  dueDate: optionalDate,
})

export const taskUpdateSchema = taskCreateSchema.extend({
  id: z.coerce.number().int().positive(),
  status: taskStatusSchema,
})

export const taskIdSchema = z.coerce.number().int().positive()
export const plantIdSchema = z.coerce.number().int().positive()
export const harvestIdSchema = idSchema
export const rejectReasonSchema = textSchema(2_000)

export const profileSchema = z.object({
  fullName: textSchema(120),
  phoneNumber: optionalTextSchema(20),
  image: optionalTextSchema(2_000_000),
})

export const userCreateSchema = z.object({
  fullName: textSchema(120),
  username: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .regex(/^[a-zA-Z0-9_]+$/, "Username hanya boleh huruf, angka, dan underscore."),
  initialPassword: z.string().min(8).max(100),
  role: roleSchema,
  phoneNumber: optionalTextSchema(20),
})

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(8).max(100),
  newPassword: z.string().min(8).max(100),
})
