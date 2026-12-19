"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react"
import styles from "./AuthForm.module.css"

type AuthMode = "login" | "signup"

type ModeCopy = {
  submitLabel: string
  switchPrompt: string
  switchLabel: string
  switchHref: string
}

const modeCopy: Record<AuthMode, ModeCopy> = {
  login: {
    submitLabel: "Log in",
    switchPrompt: "Don't have an account?",
    switchLabel: "Sign up",
    switchHref: "/signup",
  },
  signup: {
    submitLabel: "Sign up",
    switchPrompt: "Already have an account?",
    switchLabel: "Log in",
    switchHref: "/login",
  },
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const copy = modeCopy[mode]

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // Placeholder until authentication is built: log the details only.
    console.log(`[${mode}] submitted`, { email, password })
  }

  return (
    <div className={styles.wrapper}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.field}>
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={styles.input}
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={styles.input}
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

        <button type="submit" className={`btn ${styles.submit}`}>
          {copy.submitLabel}
        </button>
      </form>

      <p className={styles.switch}>
        {copy.switchPrompt} <Link href={copy.switchHref}>{copy.switchLabel}</Link>
      </p>
    </div>
  )
}
