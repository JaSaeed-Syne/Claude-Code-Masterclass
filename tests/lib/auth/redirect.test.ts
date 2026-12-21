import { describe, it, expect } from "vitest"
import { safeRedirectPath } from "@/lib/auth/redirect"

describe("safeRedirectPath", () => {
  it("keeps a plain path on this site", () => {
    expect(safeRedirectPath("/heists/42")).toBe("/heists/42")
  })

  it("falls back to /heists when no target is given", () => {
    expect(safeRedirectPath(null)).toBe("/heists")
    expect(safeRedirectPath(undefined)).toBe("/heists")
    expect(safeRedirectPath("")).toBe("/heists")
  })

  it("rejects absolute URLs to other sites", () => {
    expect(safeRedirectPath("https://evil.example.com")).toBe("/heists")
  })

  it("rejects protocol-relative URLs", () => {
    expect(safeRedirectPath("//evil.example.com")).toBe("/heists")
  })

  it("rejects backslash tricks that browsers treat as protocol-relative", () => {
    expect(safeRedirectPath("/\\evil.example.com")).toBe("/heists")
  })
})
