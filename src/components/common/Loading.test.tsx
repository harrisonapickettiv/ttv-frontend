import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Loading } from "./Loading";

describe("Loading", () => {
  it("renders loading spinner", () => {
    render(<Loading />);

    const loadingText = screen.getByText("Loading...");
    expect(loadingText).toBeInTheDocument();
  });

  it("has correct accessibility role", () => {
    render(<Loading />);

    const spinner = screen.getByRole("status");
    expect(spinner).toBeInTheDocument();
  });
});
