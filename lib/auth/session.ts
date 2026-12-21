import { cookies } from "next/headers"
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from "./constants"
import type { StoredUser } from "./users"
import { signToken, verifyToken } from "./token"

export type SessionUser = {
  id: string
  email: string
}

/** Creates a signed session cookie for the user. Call only from a server action or route handler. */
export async function setSessionCookie(user: Pick<StoredUser, "id" | "email">): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS
  const token = await signToken({ sub: user.id, email: user.email, exp })

  const store = await cookies()
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE_NAME)
}

/** Returns the logged-in user for this request, or null when logged out or the session is invalid. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE_NAME)?.value
  if (!token) {
    return null
  }

  const payload = await verifyToken(token)
  if (!payload) {
    return null
  }
  return { id: payload.sub, email: payload.email }
}
