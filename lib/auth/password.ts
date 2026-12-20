import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number }
) => Promise<Buffer>

const KEY_LENGTH = 64
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 }
const HASH_PREFIX = "scrypt"

/** Hashes a password as `scrypt$<saltHex>$<hashHex>`. Never store the plain password. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const hash = await scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS)
  return `${HASH_PREFIX}$${salt.toString("hex")}$${hash.toString("hex")}`
}

/** Checks a password against a stored hash in constant time. Returns false for malformed hashes. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [prefix, saltHex, hashHex] = stored.split("$")
  if (prefix !== HASH_PREFIX || !saltHex || !hashHex) {
    return false
  }

  const expected = Buffer.from(hashHex, "hex")
  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), expected.length, SCRYPT_OPTIONS)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}
