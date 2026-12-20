import AuthForm from "@/components/AuthForm"
import Footer from "@/components/Footer"

type LoginPageProps = {
  searchParams: Promise<{ from?: string | string[] }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { from } = await searchParams
  const redirectTo = typeof from === "string" ? from : undefined

  return (
    <div className="center-content">
      <div className="page-content">
        <h2 className="form-title">Log in to Your Account</h2>
        <AuthForm mode="login" redirectTo={redirectTo} />
      </div>
      <Footer />
    </div>
  )
}
