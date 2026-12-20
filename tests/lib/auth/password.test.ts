import { describe, it, expect } from "vitest"
import { hashPassword, verifyPassword } from "@/lib/auth/password"

describe("password hashing", () => {
  it("verifies the original password against its hash", async () => {
    const hash = await hashPassword("correct-horse")
    expect(await verifyPassword("correct-horse", hash)).toBe(true)
  })

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("correct-horse")
    expect(await verifyPassword("wrong-password", hash)).toBe(false)
  })

  it("never stores the plain password", async () => {
    const hash = await hashPassword("correct-horse")
    expect(hash).not.toContain("correct-horse")
  })

  it("gives different hashes for the same password (random salt)", async () => {
    const first = await hashPassword("same-password")
    const second = await hashPassword("same-password")
    expect(first).not.toBe(second)
  })

  it("returns false for a malformed stored hash instead of throwing", async () => {
    expect(await verifyPassword("anything", "not-a-real-hash")).toBe(false)
  })
})
