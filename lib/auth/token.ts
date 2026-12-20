// Signs and verifies session tokens with HMAC-SHA256 using Web Crypto,
// so the same code runs in the Node.js and Edge runtimes (the proxy may use either).

export type SessionPayload = {
  sub: string
  email: string
  exp: number // Unix time in seconds
}

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function toBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/")
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(new ArrayBuffer(binary.length))
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function getSecret(): string {
  const secret = process.env.AUTH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET is missing or shorter than 32 characters. Set it in .env.local.")
  }
  return secret
}

async function hmacKey(secret: string, usage: "sign" | "verify"): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    [usage]
  )
}

export async function signToken(payload: SessionPayload): Promise<string> {
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)))
  const key = await hmacKey(getSecret(), "sign")
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(body))
  return `${body}.${toBase64Url(new Uint8Array(signature))}`
}

/** Returns the payload if the signature is valid and the token has not expired; otherwise null. */
export async function verifyToken(token: string, now = Date.now()): Promise<SessionPayload | null> {
  const [body, signature, extra] = token.split(".")
  if (!body || !signature || extra !== undefined) {
    return null
  }

  const key = await hmacKey(getSecret(), "verify")
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    fromBase64Url(signature),
    encoder.encode(body)
  )
  if (!valid) {
    return null
  }

  let payload: SessionPayload
  try {
    payload = JSON.parse(decoder.decode(fromBase64Url(body))) as SessionPayload
  } catch {
    return null
  }

  if (typeof payload.exp !== "number" || payload.exp * 1000 <= now) {
    return null
  }
  return payload
}
