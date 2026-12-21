import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"

// component imports
import SkeletonCard from "@/components/SkeletonCard"

describe("SkeletonCard", () => {
  it("announces a loading state to assistive technology", () => {
    render(<SkeletonCard />)

    const status = screen.getByRole("status", { name: /loading/i })
    expect(status).toBeInTheDocument()
  })
})
