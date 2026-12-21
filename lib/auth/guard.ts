import { HOME_AUTHENTICATED_PATH, LOGIN_PATH, SIGNUP_PATH } from "./constants"

/**
 * Decides whether a request should be redirected, based on the path and login state.
 * Returns the redirect target, or null to let the request through.
 * Kept free of Next.js imports so every rule can be unit tested.
 */
export function getGuardRedirect(
  pathname: string,
  search: string,
  isAuthenticated: boolean
): string | null {
  const isProtected = pathname === "/heists" || pathname.startsWith("/heists/")
  if (isProtected && !isAuthenticated) {
    const from = encodeURIComponent(`${pathname}${search}`)
    return `${LOGIN_PATH}?from=${from}`
  }

  const isAuthPage = pathname === LOGIN_PATH || pathname === SIGNUP_PATH
  if (isAuthPage && isAuthenticated) {
    return HOME_AUTHENTICATED_PATH
  }

  return null
}
