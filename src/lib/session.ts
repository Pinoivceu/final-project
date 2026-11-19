import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { SessionPayload } from './definitions'
import { cookies } from 'next/headers' 

function getEncodedKey() {
  const secretKey = process.env.SESSION_SECRET
  if (!secretKey || secretKey.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters.")
  }
  return new TextEncoder().encode(secretKey)
}
 
export async function encrypt(payload: SessionPayload) {
  const encodedKey = getEncodedKey()
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey)
}
 
export async function decrypt(session: string | undefined = '') {
  try {
    const encodedKey = getEncodedKey()
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload
  } catch {
  }
}

 
export async function createSession(userId: string, role: "owner" | "mandor") {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const session = await encrypt({ userId, expiresAt: expiresAt.getTime(), role })
  const cookieStore = await cookies()
 
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}

export async function updateSession() {
  const session = (await cookies()).get('session')?.value
  const payload = await decrypt(session)
 
  if (!session || !payload) {
    return null
  }
 
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
 
  const cookieStore = await cookies()
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: true,
    expires: expires,
    sameSite: 'lax',
    path: '/',
  })
}
 
export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}
