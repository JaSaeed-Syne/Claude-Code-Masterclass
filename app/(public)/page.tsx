// this page should be used only as a splash page to decide where a user should be navigated to
// when logged in --> to /heists
// when not logged in --> to /login

import { Clock8 } from "lucide-react"
import Footer from "@/components/Footer"

export default function Home() {
  return (
    <div className="center-content">
      <div className="page-content">
        <h1>
          P<Clock8 className="logo" strokeWidth={2.75} />cket Heist
        </h1>
        <div>Tiny missions. Big office mischief.</div>
        <p>
          Pocket Heist turns everyday office life into playful missions. Create a heist, assign
          it to a colleague, and track which missions are still active or already expired.
          Log in to get started, or sign up for a new account.
        </p>
      </div>
      <Footer />
    </div>
  )
}
