import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HeroSection } from "./HeroSection";

describe("HeroSection", () => {
  const renderHeroSection = () => {
    return render(
      <MemoryRouter>
        <HeroSection />
      </MemoryRouter>
    );
  };

  describe("Content Display", () => {
    it("renders hero heading", () => {
      renderHeroSection();
      expect(screen.getByRole("heading", { name: "Discover Your Next Adventure" })).toBeInTheDocument();
    });

    it("renders hero tagline/description", () => {
      renderHeroSection();
      expect(screen.getByText(/Explore our curated collection/)).toBeInTheDocument();
      expect(screen.getByText(/From strategic epics to party favorites/)).toBeInTheDocument();
    });

    it("renders complete description text", () => {
      renderHeroSection();
      const description = screen.getByText(
        "Explore our curated collection of premium board games. From strategic epics to party favorites, find the perfect game for your tabletop."
      );
      expect(description).toBeInTheDocument();
    });
  });

  describe("Call-to-Action Buttons", () => {
    it("renders Browse Games button", () => {
      renderHeroSection();
      const browseButton = screen.getByRole("button", { name: "Browse Games" });
      expect(browseButton).toBeInTheDocument();
    });

    it("renders Featured Titles button", () => {
      renderHeroSection();
      const featuredButton = screen.getByRole("button", { name: "Featured Titles" });
      expect(featuredButton).toBeInTheDocument();
    });

    it("Browse Games button has correct link", () => {
      renderHeroSection();
      const browseLink = screen.getByRole("link", { name: "Browse Games" });
      expect(browseLink).toHaveAttribute("href", "/games");
    });

    it("Featured Titles button has correct link", () => {
      renderHeroSection();
      const featuredLink = screen.getByRole("link", { name: "Featured Titles" });
      expect(featuredLink).toHaveAttribute("href", "/games?featured=true");
    });

    it("Browse Games button has arrow icon", () => {
      renderHeroSection();
      const arrowIcon = document.querySelector('svg[data-icon="arrow-right"]');
      expect(arrowIcon).toBeInTheDocument();
    });
  });

  describe("Layout and Styling", () => {
    it("has hero-section class", () => {
      renderHeroSection();
      const heroSection = document.querySelector(".hero-section");
      expect(heroSection).toBeInTheDocument();
    });

    it("has hero-content class on content column", () => {
      renderHeroSection();
      const heroContent = document.querySelector(".hero-content");
      expect(heroContent).toBeInTheDocument();
    });

    it("uses Bootstrap grid classes", () => {
      renderHeroSection();
      const container = document.querySelector(".container");
      const row = document.querySelector(".row");
      const col = document.querySelector(".col-lg-7");

      expect(container).toBeInTheDocument();
      expect(row).toBeInTheDocument();
      expect(col).toBeInTheDocument();
    });

    it("has responsive column classes", () => {
      renderHeroSection();
      const contentCol = document.querySelector(".col-lg-7");
      const imageCol = document.querySelector(".col-lg-5");

      expect(contentCol).toBeInTheDocument();
      expect(imageCol).toBeInTheDocument();
      expect(imageCol).toHaveClass("d-none", "d-lg-block");
    });
  });

  describe("Accessibility", () => {
    it("heading has proper hierarchy", () => {
      renderHeroSection();
      const heading = screen.getByRole("heading", { level: 1 });
      expect(heading).toHaveTextContent("Discover Your Next Adventure");
    });

    it("buttons are properly linked", () => {
      renderHeroSection();
      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(2);

      links.forEach(link => {
        expect(link).toHaveAttribute("href");
      });
    });
  });
});