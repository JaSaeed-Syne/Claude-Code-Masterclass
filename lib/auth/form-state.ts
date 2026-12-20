/** State returned by the auth server actions to the form. */
export type AuthFormState = {
  error?: string
  /** Echoed back so the email field keeps its value after a failed submit. */
  email?: string
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MIN_PASSWORD_LENGTH = 8
