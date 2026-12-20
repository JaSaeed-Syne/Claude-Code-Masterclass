import { randomUUID } from "node:crypto"
import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"
import { hashPassword } from "./password"

/**
 * Local file-backed user store for development.
 * Replace with a real database before deploying. Only this file knows about storage.
 */
export type StoredUser = {
  id: string
  email: string
  passwordHash: string
  createdAt: string
}

export class EmailTakenError extends Error {
  constructor() {
    super("An account with this email already exists.")
    this.name = "EmailTakenError"
  }
}

const DATA_DIR = path.join(process.cwd(), "data")
const USERS_FILE = path.join(DATA_DIR, "users.json")

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

async function readUsers(): Promise<StoredUser[]> {
  try {
    const raw = await readFile(USERS_FILE, "utf8")
    return JSON.parse(raw) as StoredUser[]
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return []
    }
    // Surface unreadable data instead of silently treating it as empty.
    throw error
  }
}

async function writeUsers(users: StoredUser[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true })
  // Write to a temp file, then rename, so a crash never leaves a half-written file.
  const tempFile = `${USERS_FILE}.tmp`
  await writeFile(tempFile, JSON.stringify(users, null, 2), "utf8")
  await rename(tempFile, USERS_FILE)
}

export async function findUserByEmail(email: string): Promise<StoredUser | undefined> {
  const normalized = normalizeEmail(email)
  const users = await readUsers()
  return users.find((user) => user.email === normalized)
}

export async function createUser(email: string, password: string): Promise<StoredUser> {
  const normalized = normalizeEmail(email)
  const users = await readUsers()
  if (users.some((user) => user.email === normalized)) {
    throw new EmailTakenError()
  }

  const user: StoredUser = {
    id: randomUUID(),
    email: normalized,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  }
  await writeUsers([...users, user])
  return user
}
