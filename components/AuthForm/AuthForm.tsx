"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react"
import { logIn, signUp } from "@/app/actions/auth"
import type { AuthFormState } from "@/lib/auth/form-state"
import styles from "./AuthForm.module.css"

type AuthMode = "login" | "signup"

type ModeCopy = {
  submitLabel: string
  pendingLabel: string
  switchPrompt: string
  switchLabel: string
  switchHref: string
}

const modeCopy: Record<AuthMode, ModeCopy> = {
  login: {
    submitLabel: "Log in",
    pendingLabel: "Logging in...",
    switchPrompt: "Don't have an account?",
    switchLabel: "Sign up",
    switchHref: "/signup",
  },
  signup: {
    submitLabel: "Sign up",
    pendingLabel: "Signing up...",
    switchPrompt: "Already have an account?",
    switchLabel: "Log in",
    switchHref: "/login",
  },
}

const initialState: AuthFormState = {}

type AuthFormProps = {
  mode: AuthMode
  /** Path to return to after a successful login, such as a deep link. Validated on the server. */
  redirectTo?: string
}

export default function AuthForm({ mode, redirectTo }: AuthFormProps) {
  const action = mode === "login" ? logIn : signUp
  const [state, formAction, isPending] = useActionState(action, initialState)
  const [showPassword, setShowPassword] = useState(false)

  const copy = modeCopy[mode]

  return (
    <div className={styles.wrapper}>
      <form className={styles.form} action={formAction}>
        {mode === "login" && redirectTo && (
          <input type="hidden" name="redirectTo" value={redirectTo} />
        )}

        <label className={styles.field}>
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            defaultValue={state.email ?? ""}
            key={`email-${state.email ?? ""}`}
            className={styles.input}
            aria-invalid={state.error ? true : undefined}
          />
        </label>

        <label className={styles.field}>
          <span>Password</span>
          <div className={styles.passwordRow}>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={mode === "signup" ? 8 : undefined}
              className={styles.input}
              aria-invalid={state.error ? true : undefined}
            />
            <button
              type="button"
              className={styles.toggle}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        {state.error && (
          <p role="alert" className={styles.error}>
            {state.error}
          </p>
        )}

        <button type="submit" className={`btn ${styles.submit}`} disabled={isPending}>
          {isPending ? copy.pendingLabel : copy.submitLabel}
        </button>
      </form>

      <p className={styles.switch}>
        {copy.switchPrompt} <Link href={copy.switchHref}>{copy.switchLabel}</Link>
      </p>
    </div>
  )
}
