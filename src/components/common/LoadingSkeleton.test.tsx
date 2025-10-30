import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GameCardSkeleton, GameGridSkeleton } from "./LoadingSkeleton";

describe("LoadingSkeleton", () => {
  describe("GameCardSkeleton", () => {
    it("renders a skeleton card", () => {
      const { container } = render(<GameCardSkeleton />);

      // Check for the card structure
      const card = container.querySelector(".game-card");
      expect(card).toBeInTheDocument();
    });

    it("renders skeleton elements with correct structure", () => {
      const { container } = render(<GameCardSkeleton />);

      // Should have multiple skeleton divs
      const skeletons = container.querySelectorAll(".skeleton");
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it("renders card body", () => {
      const { container } = render(<GameCardSkeleton />);

      const cardBody = container.querySelector(".card-body");
      expect(cardBody).toBeInTheDocument();
    });

    it("has proper styling for image placeholder", () => {
      const { container } = render(<GameCardSkeleton />);

      const imageSkeleton = container.querySelector(
        ".skeleton[style*='height: 300px']"
      );
      expect(imageSkeleton).toBeInTheDocument();
    });
  });

  describe("GameGridSkeleton", () => {
    it("renders a grid layout", () => {
      const { container } = render(<GameGridSkeleton />);

      const row = container.querySelector(".row");
      expect(row).toBeInTheDocument();
    });

    it("renders 8 skeleton cards", () => {
      const { container } = render(<GameGridSkeleton />);

      const cards = container.querySelectorAll(".game-card");
      expect(cards).toHaveLength(8);
    });

    it("renders skeleton cards in columns", () => {
      const { container } = render(<GameGridSkeleton />);

      const cols = container.querySelectorAll(".col");
      expect(cols.length).toBeGreaterThan(0);
    });

    it("applies responsive grid classes", () => {
      const { container } = render(<GameGridSkeleton />);

      const row = container.querySelector(".row");
      expect(row).toHaveClass("row-cols-1");
      expect(row).toHaveClass("row-cols-sm-2");
      expect(row).toHaveClass("row-cols-lg-3");
      expect(row).toHaveClass("row-cols-xl-4");
    });

    it("applies gap spacing class", () => {
      const { container } = render(<GameGridSkeleton />);

      const row = container.querySelector(".row");
      expect(row).toHaveClass("g-4");
    });
  });

  describe("Integration", () => {
    it("GameGridSkeleton uses GameCardSkeleton components", () => {
      const { container } = render(<GameGridSkeleton />);

      // Each card should have the skeleton structure from GameCardSkeleton
      const cards = container.querySelectorAll(".game-card");
      expect(cards).toHaveLength(8);

      // Each card should have card body
      const cardBodies = container.querySelectorAll(".card-body");
      expect(cardBodies).toHaveLength(8);
    });
  });
});
