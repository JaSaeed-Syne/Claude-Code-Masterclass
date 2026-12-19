import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi, afterEach } from "vitest"

// component imports
import AuthForm from "@/components/AuthForm"

describe("AuthForm", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("renders email, password and submit controls for login", () => {
    render(<AuthForm mode="login" />)

    expect(screen.getByLabelText(/email/i)).toHaveAttribute("type", "email")
    expect(screen.getByLabelText(/^password$/i)).toHaveAttribute("type", "password")
    expect(screen.getByRole("button", { name: /^log in$/i })).toHaveAttribute("type", "submit")
  })

  it("toggles password visibility with the show and hide button", async () => {
    const user = userEvent.setup()
    render(<AuthForm mode="login" />)

    const password = screen.getByLabelText(/^password$/i)
    await user.click(screen.getByRole("button", { name: /show password/i }))
    expect(password).toHaveAttribute("type", "text")

    await user.click(screen.getByRole("button", { name: /hide password/i }))
    expect(password).toHaveAttribute("type", "password")
  })

  it("logs the email and password to the console on submit", async () => {
    const user = userEvent.setup()
    const log = vi.spyOn(console, "log").mockImplementation(() => {})
    render(<AuthForm mode="signup" />)

    await user.type(screen.getByLabelText(/email/i), "agent@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "secret123")
    await user.click(screen.getByRole("button", { name: /^sign up$/i }))

    expect(log).toHaveBeenCalledWith("[signup] submitted", {
      email: "agent@example.com",
      password: "secret123",
    })
  })

  it("links to the other form", () => {
    const { unmount } = render(<AuthForm mode="login" />)
    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute("href", "/signup")
    unmount()

    render(<AuthForm mode="signup" />)
    expect(screen.getByRole("link", { name: /log in/i })).toHaveAttribute("href", "/login")
  })
})
