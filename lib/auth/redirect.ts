export const DEFAULT_AUTHENTICATED_PATH = "/heists"

/**
 * Returns the path to redirect to after login, but only when it is a plain path
 * on this site. Anything else (absolute URLs, protocol-relative `//host`, backslash
 * tricks) falls back to the default, which prevents open redirects.
 */
export function safeRedirectPath(candidate: string | null | undefined): string {
  if (!candidate || !candidate.startsWith("/")) {
    return DEFAULT_AUTHENTICATED_PATH
  }
  if (candidate.startsWith("//") || candidate.startsWith("/\\")) {
    return DEFAULT_AUTHENTICATED_PATH
  }
  return candidate
}
