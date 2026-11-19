export type PlantRow = {
  id: number
  variety: string
  status: string
  plantedAt: Date | string | null
  locationCoordinate: unknown
  landId: string
  createdAt: Date | string
}

export type HarvestRow = {
  id: string
  harvestDate: Date | string
  totalWeight: number
  variety: string | null
  notes: string | null
  landId: string
  land?: {
    landName: string
    mandor?: { fullName: string } | null
  }
}

export type TaskRow = {
  id: number
  title: string
  description: string | null
  activityType: string
  status: string
  dueDate: Date | string | null
  startedAt: Date | string | null
  completedAt: Date | string | null
  verifiedAt: Date | string | null
  rejectionReason: string | null
  image: string | null
  landId: string
  mandorId: string
  createdAt: Date | string
  updatedAt: Date | string
  land?: { landName: string } | null
  mandor?: { fullName: string; image: string | null } | null
}

export type LandRow = {
  id: string
  landName: string
  areaSize: number
  locationAddress: string | null
  coordinates: unknown
  image: string | null
  mandorId: string
  isActive: boolean
  createdAt: Date | string
  updatedAt: Date | string
  mandor?: { fullName: string } | null
}

export type UserRow = {
  id: string
  fullName: string
  image: string | null
  phoneNumber: string | null
  role: string
  status: string
}

export type ActionError = Error | { message?: string }
