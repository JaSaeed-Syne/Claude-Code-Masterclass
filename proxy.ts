import { NextResponse, type NextRequest } from "next/server"
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants"
import { getGuardRedirect } from "@/lib/auth/guard"
import { verifyToken } from "@/lib/auth/token"

// Runs before protected and auth pages render. Redirect rules live in lib/auth/guard.ts.
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const isAuthenticated = token ? (await verifyToken(token)) !== null : false

  const { pathname, search } = request.nextUrl
  const target = getGuardRedirect(pathname, search, isAuthenticated)
  if (target) {
    return NextResponse.redirect(new URL(target, request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/heists/:path*", "/login", "/signup"],
}
