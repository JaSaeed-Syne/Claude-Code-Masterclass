import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"

// component imports
import Footer from "@/components/Footer"

describe("Footer", () => {
  it("renders the copyright notice with the current year", () => {
    render(<Footer />)

    const year = new Date().getFullYear()
    expect(screen.getByText(new RegExp(`© ${year} Pocket Heist`))).toBeInTheDocument()
  })
})
