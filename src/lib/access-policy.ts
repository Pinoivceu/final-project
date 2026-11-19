export type AccessActor = {
  id: string
  role: "owner" | "mandor"
}

export function canAccessMandorRecord(
  user: AccessActor,
  record: { mandorId: string }
): boolean {
  return user.role === "mandor" && record.mandorId === user.id
}

export function assertMandorLand(
  user: AccessActor,
  land: { mandorId: string }
): void {
  if (!canAccessMandorRecord(user, land)) {
    throw new Error("Anda tidak berhak mengubah data lahan ini.")
  }
}

export function assertMandorTask(
  user: AccessActor,
  task: { mandorId: string }
): void {
  if (!canAccessMandorRecord(user, task)) {
    throw new Error("Anda tidak berhak mengubah tugas ini.")
  }
}
