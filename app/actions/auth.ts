"use server"

import { redirect } from "next/navigation"
import { HOME_AUTHENTICATED_PATH, LOGIN_PATH } from "@/lib/auth/constants"
import { EMAIL_PATTERN, MIN_PASSWORD_LENGTH, type AuthFormState } from "@/lib/auth/form-state"
import { hashPassword, verifyPassword } from "@/lib/auth/password"
import { clearSessionCookie, setSessionCookie } from "@/lib/auth/session"
import { safeRedirectPath } from "@/lib/auth/redirect"
import { EmailTakenError, createUser, findUserByEmail, normalizeEmail } from "@/lib/auth/users"

const INVALID_CREDENTIALS = "Email or password is incorrect."

// Used when no account matches the email, so login takes the same time either way
// and cannot be used to discover which emails are registered.
let dummyHashPromise: Promise<string> | undefined
function getDummyHash(): Promise<string> {
  dummyHashPromise ??= hashPassword("unused-placeholder-password")
  return dummyHashPromise
}

function readField(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

export async function signUp(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = normalizeEmail(readField(formData, "email"))
  const password = readField(formData, "password")

  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address.", email }
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`, email }
  }

  let user
  try {
    user = await createUser(email, password)
  } catch (error) {
    if (error instanceof EmailTakenError) {
      return { error: error.message, email }
    }
    throw error
  }

  await setSessionCookie({ id: user.id, email: user.email })
  // redirect() throws internally, so it must stay outside any try block.
  redirect(HOME_AUTHENTICATED_PATH)
}

export async function logIn(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = normalizeEmail(readField(formData, "email"))
  const password = readField(formData, "password")
  const redirectTo = safeRedirectPath(readField(formData, "redirectTo"))

  const user = await findUserByEmail(email)
  const passwordOk = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()))

  if (!user || !passwordOk) {
    return { error: INVALID_CREDENTIALS, email }
  }

  // Pass only the fields the session needs, never the stored password hash.
  await setSessionCookie({ id: user.id, email: user.email })
  redirect(redirectTo)
}

export async function logOut(): Promise<void> {
  await clearSessionCookie()
  redirect(LOGIN_PATH)
}
