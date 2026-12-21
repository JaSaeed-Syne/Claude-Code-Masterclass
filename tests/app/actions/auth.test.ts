import { describe, it, expect, vi, beforeEach } from "vitest"

const redirectMock = vi.hoisted(() =>
  vi.fn((url: string) => {
    // next/navigation's redirect() throws; mirror that so the action stops here.
    throw Object.assign(new Error("NEXT_REDIRECT"), { digest: `NEXT_REDIRECT;${url}` })
  })
)
vi.mock("next/navigation", () => ({ redirect: redirectMock }))

const usersMock = vi.hoisted(() => ({
  createUser: vi.fn(),
  findUserByEmail: vi.fn(),
  normalizeEmail: (email: string) => email.trim().toLowerCase(),
  EmailTakenError: class EmailTakenError extends Error {
    constructor() {
      super("An account with this email already exists.")
    }
  },
}))
vi.mock("@/lib/auth/users", () => usersMock)

const sessionMock = vi.hoisted(() => ({
  setSessionCookie: vi.fn(async () => undefined),
  clearSessionCookie: vi.fn(async () => undefined),
}))
vi.mock("@/lib/auth/session", () => sessionMock)

import { hashPassword } from "@/lib/auth/password"
import { logIn, logOut, signUp } from "@/app/actions/auth"

function form(values: Record<string, string>): FormData {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) {
    data.set(key, value)
  }
  return data
}

/** Runs an action and returns the redirect target, or fails if it returned normally. */
async function redirectTargetOf(run: () => Promise<unknown>): Promise<string> {
  try {
    await run()
  } catch (error) {
    const digest = (error as { digest?: string }).digest ?? ""
    return digest.replace("NEXT_REDIRECT;", "")
  }
  throw new Error("Expected a redirect")
}

const initial = {}

describe("signUp", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("rejects an invalid email without creating an account", async () => {
    const result = await signUp(initial, form({ email: "not-an-email", password: "long-enough" }))

    expect(result.error).toBe("Enter a valid email address.")
    expect(result.email).toBe("not-an-email")
    expect(usersMock.createUser).not.toHaveBeenCalled()
  })

  it("rejects a password shorter than 8 characters", async () => {
    const result = await signUp(initial, form({ email: "a@b.co", password: "short" }))
    expect(result.error).toBe("Password must be at least 8 characters.")
  })

  it("returns a readable error when the email is already registered", async () => {
    usersMock.createUser.mockRejectedValueOnce(new usersMock.EmailTakenError())

    const result = await signUp(initial, form({ email: "a@b.co", password: "long-enough" }))
    expect(result.error).toBe("An account with this email already exists.")
  })

  it("creates the account, sets the session and redirects to /heists", async () => {
    usersMock.createUser.mockResolvedValueOnce({ id: "u1", email: "a@b.co" })

    const target = await redirectTargetOf(() =>
      signUp(initial, form({ email: "A@B.co", password: "long-enough" }))
    )

    expect(usersMock.createUser).toHaveBeenCalledWith("a@b.co", "long-enough")
    expect(sessionMock.setSessionCookie).toHaveBeenCalledWith({ id: "u1", email: "a@b.co" })
    expect(target).toBe("/heists")
  })
})

describe("logIn", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns the same generic error for an unknown email and a wrong password", async () => {
    usersMock.findUserByEmail.mockResolvedValueOnce(undefined)
    const unknown = await logIn(initial, form({ email: "x@y.co", password: "whatever-pass" }))

    usersMock.findUserByEmail.mockResolvedValueOnce({
      id: "u1",
      email: "a@b.co",
      passwordHash: await hashPassword("right-password"),
    })
    const wrong = await logIn(initial, form({ email: "a@b.co", password: "wrong-password" }))

    expect(unknown.error).toBe("Email or password is incorrect.")
    expect(wrong.error).toBe("Email or password is incorrect.")
    expect(sessionMock.setSessionCookie).not.toHaveBeenCalled()
  })

  it("sets the session and redirects to /heists after a correct password", async () => {
    usersMock.findUserByEmail.mockResolvedValueOnce({
      id: "u1",
      email: "a@b.co",
      passwordHash: await hashPassword("right-password"),
    })

    const target = await redirectTargetOf(() =>
      logIn(initial, form({ email: "a@b.co", password: "right-password" }))
    )
    expect(sessionMock.setSessionCookie).toHaveBeenCalledWith({ id: "u1", email: "a@b.co" })
    expect(target).toBe("/heists")
  })

  it("returns the user to a safe deep link", async () => {
    usersMock.findUserByEmail.mockResolvedValueOnce({
      id: "u1",
      email: "a@b.co",
      passwordHash: await hashPassword("right-password"),
    })

    const target = await redirectTargetOf(() =>
      logIn(initial, form({ email: "a@b.co", password: "right-password", redirectTo: "/heists/42" }))
    )
    expect(target).toBe("/heists/42")
  })

  it("ignores an external redirect target", async () => {
    usersMock.findUserByEmail.mockResolvedValueOnce({
      id: "u1",
      email: "a@b.co",
      passwordHash: await hashPassword("right-password"),
    })

    const target = await redirectTargetOf(() =>
      logIn(
        initial,
        form({ email: "a@b.co", password: "right-password", redirectTo: "https://evil.example.com" })
      )
    )
    expect(target).toBe("/heists")
  })
})

describe("logOut", () => {
  it("clears the session and redirects to /login", async () => {
    vi.clearAllMocks()
    const target = await redirectTargetOf(() => logOut())

    expect(sessionMock.clearSessionCookie).toHaveBeenCalled()
    expect(target).toBe("/login")
  })
})
