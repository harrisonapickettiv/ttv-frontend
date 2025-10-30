import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { Home } from "./Home";

describe("Home", () => {
  const renderHome = () => {
    return render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    );
  };

  it("renders the home page", () => {
    renderHome();

    expect(screen.getByText("Discover Your Next Adventure")).toBeInTheDocument();
  });

  it("renders hero section heading", () => {
    renderHome();

    expect(
      screen.getByText("Discover Your Next Adventure")
    ).toBeInTheDocument();
  });

  it("renders hero section tagline", () => {
    renderHome();

    expect(
      screen.getByText(
        "Explore our curated collection of premium board games. From strategic epics to party favorites, find the perfect game for your tabletop."
      )
    ).toBeInTheDocument();
  });

  it("renders browse games button", () => {
    renderHome();

    expect(
      screen.getByRole("button", { name: "Browse Games" })
    ).toBeInTheDocument();
  });

  it("renders featured titles button", () => {
    renderHome();

    expect(
      screen.getByRole("button", { name: "Featured Titles" })
    ).toBeInTheDocument();
  });

  it("browse games button links to /games", () => {
    renderHome();

    const browseButton = screen.getByRole("link", { name: "Browse Games" });
    expect(browseButton).toHaveAttribute("href", "/games");
  });

  it("featured titles button links to /games?featured=true", () => {
    renderHome();

    const featuredButton = screen.getByRole("link", {
      name: "Featured Titles",
    });
    expect(featuredButton).toHaveAttribute("href", "/games?featured=true");
  });
});