import "server-only"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import prisma from "@/lib/prisma"
import { decrypt } from "@/lib/session"
export { assertMandorLand, assertMandorTask } from "@/lib/access-policy"

export type AuthUser = {
  id: string
  fullName: string
  username: string
  role: "owner" | "mandor"
  status: "active"
  image: string | null
}

const authUserSelect = {
  id: true,
  fullName: true,
  username: true,
  role: true,
  status: true,
  image: true,
} as const

export async function getSessionUser(): Promise<AuthUser | null> {
  const token = (await cookies()).get("session")?.value
  const payload = await decrypt(token)

  if (!payload || typeof payload.userId !== "string") {
    return null
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: authUserSelect,
  })

  if (
    !user ||
    user.status !== "active" ||
    (user.role !== "owner" && user.role !== "mandor")
  ) {
    return null
  }

  return user as AuthUser
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getSessionUser()
  if (!user) {
    throw new Error("Sesi tidak valid atau akun tidak aktif.")
  }
  return user
}

export async function requireOwner(): Promise<AuthUser> {
  const user = await requireUser()
  if (user.role !== "owner") {
    throw new Error("Akses hanya untuk owner.")
  }
  return user
}

export async function requireMandor(): Promise<AuthUser> {
  const user = await requireUser()
  if (user.role !== "mandor") {
    throw new Error("Akses hanya untuk mandor.")
  }
  return user
}

export async function requireOwnerPage(): Promise<AuthUser> {
  const user = await getSessionUser()
  if (!user || user.role !== "owner") {
    redirect("/login")
  }
  return user
}

export async function requireMandorPage(): Promise<AuthUser> {
  const user = await getSessionUser()
  if (!user || user.role !== "mandor") {
    redirect("/login")
  }
  return user
}
