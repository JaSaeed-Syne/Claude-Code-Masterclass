import { render, screen } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"

vi.mock("@/app/actions/auth", () => ({
  logIn: vi.fn(),
  signUp: vi.fn(),
  logOut: vi.fn(),
}))

// component imports
import Navbar from "@/components/Navbar"

describe("Navbar", () => {
  it("renders the main heading", () => {
    render(<Navbar />)

    const heading = screen.getByRole("heading", { level: 1 })
    expect(heading).toBeInTheDocument()
  })

  it("renders the Create Heist link", () => {
    render(<Navbar />)

    const createLink = screen.getByRole("link", { name: /create heist/i })
    expect(createLink).toBeInTheDocument()
    expect(createLink).toHaveAttribute("href", "/heists/create")
  })

  it("renders a Log out button", () => {
    render(<Navbar />)

    expect(screen.getByRole("button", { name: /log out/i })).toHaveAttribute("type", "submit")
  })
})
