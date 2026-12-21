import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi, beforeEach } from "vitest"

const actions = vi.hoisted(() => ({
  logIn: vi.fn(),
  signUp: vi.fn(),
}))
vi.mock("@/app/actions/auth", () => actions)

// component imports
import AuthForm from "@/components/AuthForm"

describe("AuthForm", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    actions.logIn.mockResolvedValue({})
    actions.signUp.mockResolvedValue({})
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

  it("submits the login action with the entered email and password", async () => {
    const user = userEvent.setup()
    render(<AuthForm mode="login" />)

    await user.type(screen.getByLabelText(/email/i), "agent@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "secret123")
    await user.click(screen.getByRole("button", { name: /^log in$/i }))

    await waitFor(() => expect(actions.logIn).toHaveBeenCalledTimes(1))
    const formData = actions.logIn.mock.calls[0][1] as FormData
    expect(formData.get("email")).toBe("agent@example.com")
    expect(formData.get("password")).toBe("secret123")
  })

  it("submits the sign up action, not the login action, in signup mode", async () => {
    const user = userEvent.setup()
    render(<AuthForm mode="signup" />)

    await user.type(screen.getByLabelText(/email/i), "new@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "long-enough")
    await user.click(screen.getByRole("button", { name: /^sign up$/i }))

    await waitFor(() => expect(actions.signUp).toHaveBeenCalledTimes(1))
    expect(actions.logIn).not.toHaveBeenCalled()
  })

  it("shows the error returned by the action and keeps the email", async () => {
    actions.logIn.mockResolvedValue({
      error: "Email or password is incorrect.",
      email: "agent@example.com",
    })
    const user = userEvent.setup()
    render(<AuthForm mode="login" />)

    await user.type(screen.getByLabelText(/email/i), "agent@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "wrong")
    await user.click(screen.getByRole("button", { name: /^log in$/i }))

    expect(await screen.findByRole("alert")).toHaveTextContent("Email or password is incorrect.")
    expect(screen.getByLabelText(/email/i)).toHaveValue("agent@example.com")
  })

  it("passes the redirect target as a hidden field on login", () => {
    const { container } = render(<AuthForm mode="login" redirectTo="/heists/42" />)
    expect(container.querySelector('input[name="redirectTo"]')).toHaveValue("/heists/42")
  })

  it("links to the other form", () => {
    const { unmount } = render(<AuthForm mode="login" />)
    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute("href", "/signup")
    unmount()

    render(<AuthForm mode="signup" />)
    expect(screen.getByRole("link", { name: /log in/i })).toHaveAttribute("href", "/login")
  })
})
