import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { signToken, verifyToken, type SessionPayload } from "@/lib/auth/token"

const SECRET = "test-secret-that-is-long-enough-1234567890"
const originalSecret = process.env.AUTH_SECRET

function payload(overrides: Partial<SessionPayload> = {}): SessionPayload {
  return {
    sub: "user-1",
    email: "agent@example.com",
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...overrides,
  }
}

describe("session tokens", () => {
  beforeEach(() => {
    process.env.AUTH_SECRET = SECRET
  })

  afterEach(() => {
    process.env.AUTH_SECRET = originalSecret
  })

  it("verifies a token it signed and returns the payload", async () => {
    const token = await signToken(payload())
    const result = await verifyToken(token)
    expect(result).toMatchObject({ sub: "user-1", email: "agent@example.com" })
  })

  it("rejects a token whose payload was changed", async () => {
    const token = await signToken(payload())
    const [, signature] = token.split(".")
    const forgedBody = Buffer.from(
      JSON.stringify(payload({ email: "admin@example.com" }))
    ).toString("base64url")

    expect(await verifyToken(`${forgedBody}.${signature}`)).toBeNull()
  })

  it("rejects a token signed with a different secret", async () => {
    const token = await signToken(payload())
    process.env.AUTH_SECRET = "a-different-secret-that-is-also-long-enough"
    expect(await verifyToken(token)).toBeNull()
  })

  it("rejects an expired token", async () => {
    const token = await signToken(payload({ exp: Math.floor(Date.now() / 1000) - 10 }))
    expect(await verifyToken(token)).toBeNull()
  })

  it("rejects malformed input", async () => {
    expect(await verifyToken("")).toBeNull()
    expect(await verifyToken("only-one-part")).toBeNull()
    expect(await verifyToken("a.b.c")).toBeNull()
  })

  it("throws a clear error when AUTH_SECRET is missing", async () => {
    delete process.env.AUTH_SECRET
    await expect(signToken(payload())).rejects.toThrow(/AUTH_SECRET/)
  })
})
