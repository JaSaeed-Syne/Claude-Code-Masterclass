import { describe, it, expect } from "vitest"
import { getGuardRedirect } from "@/lib/auth/guard"

describe("getGuardRedirect", () => {
  it.each([
    ["/heists", ""],
    ["/heists/create", ""],
    ["/heists/42", ""],
  ])("sends a logged-out visit to %s to login, keeping the path", (pathname, search) => {
    expect(getGuardRedirect(pathname, search, false)).toBe(
      `/login?from=${encodeURIComponent(pathname + search)}`
    )
  })

  it("keeps the query string when returning the user to a deep link", () => {
    expect(getGuardRedirect("/heists", "?tab=active", false)).toBe(
      `/login?from=${encodeURIComponent("/heists?tab=active")}`
    )
  })

  it.each(["/heists", "/heists/create", "/heists/42"])(
    "lets a logged-in user through on %s",
    (pathname) => {
      expect(getGuardRedirect(pathname, "", true)).toBeNull()
    }
  )

  it.each(["/login", "/signup"])("sends a logged-in visit to %s to /heists", (pathname) => {
    expect(getGuardRedirect(pathname, "", true)).toBe("/heists")
  })

  it.each(["/login", "/signup"])("lets a logged-out visitor see %s", (pathname) => {
    expect(getGuardRedirect(pathname, "", false)).toBeNull()
  })

  it.each(["/", "/preview"])("never redirects public page %s", (pathname) => {
    expect(getGuardRedirect(pathname, "", false)).toBeNull()
    expect(getGuardRedirect(pathname, "", true)).toBeNull()
  })

  it("does not treat a similar prefix like /heistsfoo as protected", () => {
    expect(getGuardRedirect("/heistsfoo", "", false)).toBeNull()
  })
})
