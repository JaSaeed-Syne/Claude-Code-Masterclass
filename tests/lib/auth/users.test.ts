import { describe, it, expect, vi, beforeEach } from "vitest"

// In-memory stand-in for the file system, so tests never touch the real data/users.json.
const files = new Map<string, string>()

vi.mock("node:fs/promises", () => {
  const notFound = (file: string) =>
    Object.assign(new Error(`ENOENT: ${file}`), { code: "ENOENT" })
  const fakeFs = {
    mkdir: async () => undefined,
    readFile: async (file: string) => {
      const value = files.get(file)
      if (value === undefined) throw notFound(file)
      return value
    },
    writeFile: async (file: string, data: string) => {
      files.set(file, data)
    },
    rename: async (from: string, to: string) => {
      const value = files.get(from)
      if (value === undefined) throw notFound(from)
      files.set(to, value)
      files.delete(from)
    },
  }
  return { ...fakeFs, default: fakeFs }
})

import { EmailTakenError, createUser, findUserByEmail } from "@/lib/auth/users"

describe("user store", () => {
  beforeEach(() => {
    files.clear()
  })

  it("creates a user with a hashed password, not the plain text", async () => {
    const user = await createUser("Agent@Example.com", "correct-horse")

    expect(user.email).toBe("agent@example.com")
    expect(user.passwordHash).toMatch(/^scrypt\$/)
    expect(user.passwordHash).not.toContain("correct-horse")
  })

  it("finds a user by email regardless of case and spaces", async () => {
    await createUser("agent@example.com", "correct-horse")

    const found = await findUserByEmail("  AGENT@example.com ")
    expect(found?.email).toBe("agent@example.com")
  })

  it("returns undefined for an unknown email", async () => {
    expect(await findUserByEmail("nobody@example.com")).toBeUndefined()
  })

  it("rejects a second account with the same email", async () => {
    await createUser("agent@example.com", "correct-horse")
    await expect(createUser("AGENT@example.com", "other-password")).rejects.toBeInstanceOf(
      EmailTakenError
    )
  })
})
