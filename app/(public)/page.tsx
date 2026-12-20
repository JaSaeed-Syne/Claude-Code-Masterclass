// this page should be used only as a splash page to decide where a user should be navigated to
// when logged in --> to /heists
// when not logged in --> to /login

import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth/session"

export default async function Home() {
  const user = await getSessionUser()
  redirect(user ? "/heists" : "/login")
}
