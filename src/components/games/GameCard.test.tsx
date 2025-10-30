import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GameCard } from "./GameCard";
import { renderWithProviders } from "@/test/utils";

describe("GameCard", () => {
  const defaultProps = {
    id: "game-1",
    name: "Catan",
    price: 44.99,
    imageUrl: "https://example.com/catan.jpg",
    minPlayers: 3,
    maxPlayers: 4,
    playtimeMinutes: 60,
    averageRating: 4.5,
  };

  describe("Basic Rendering", () => {
    it("renders game title", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      expect(screen.getByText("Catan")).toBeInTheDocument();
    });

    it("renders game price formatted correctly", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      expect(screen.getByText("$44.99")).toBeInTheDocument();
    });

    it("renders game image with correct alt text", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      const image = screen.getByAltText("Catan");
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute("src", "https://example.com/catan.jpg");
    });

    it("renders default placeholder image when no imageUrl provided", () => {
      renderWithProviders(<GameCard {...defaultProps} imageUrl={undefined} />);

      const image = screen.getByAltText("Catan");
      expect(image).toHaveAttribute("src", "/placeholder-game.png");
    });
  });

  describe("Player Count Display", () => {
    it("displays single player count when min and max are the same", () => {
      renderWithProviders(
        <GameCard {...defaultProps} minPlayers={4} maxPlayers={4} />
      );

      expect(screen.getByText("4")).toBeInTheDocument();
    });

    it("displays player range when min and max are different", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      expect(screen.getByText("3-4")).toBeInTheDocument();
    });
  });

  describe("Playtime Display", () => {
    it("displays playtime in minutes", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      expect(screen.getByText("60 min")).toBeInTheDocument();
    });

    it("displays different playtime values", () => {
      renderWithProviders(
        <GameCard {...defaultProps} playtimeMinutes={120} />
      );

      expect(screen.getByText("120 min")).toBeInTheDocument();
    });
  });

  describe("Rating Display", () => {
    it("displays average rating when provided", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      expect(screen.getByText("4.5")).toBeInTheDocument();
    });

    it("does not display rating when not provided", () => {
      renderWithProviders(
        <GameCard {...defaultProps} averageRating={undefined} />
      );

      expect(screen.queryByText("4.5")).not.toBeInTheDocument();
    });

    it("displays rating with one decimal place", () => {
      renderWithProviders(
        <GameCard {...defaultProps} averageRating={4.75} />
      );

      expect(screen.getByText("4.8")).toBeInTheDocument();
    });
  });

  describe("Badges", () => {
    it("displays 'New' badge when isNew is true", () => {
      renderWithProviders(<GameCard {...defaultProps} isNew={true} />);

      expect(screen.getByText("New")).toBeInTheDocument();
    });

    it("displays 'Featured' badge when isFeatured is true", () => {
      renderWithProviders(<GameCard {...defaultProps} isFeatured={true} />);

      expect(screen.getByText("Featured")).toBeInTheDocument();
    });

    it("displays 'Sale' badge when onSale is true", () => {
      renderWithProviders(<GameCard {...defaultProps} onSale={true} />);

      expect(screen.getByText("Sale")).toBeInTheDocument();
    });

    it("displays multiple badges when multiple flags are true", () => {
      renderWithProviders(
        <GameCard {...defaultProps} isNew={true} isFeatured={true} />
      );

      expect(screen.getByText("New")).toBeInTheDocument();
      expect(screen.getByText("Featured")).toBeInTheDocument();
    });

    it("does not display badges when flags are false or undefined", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      expect(screen.queryByText("New")).not.toBeInTheDocument();
      expect(screen.queryByText("Featured")).not.toBeInTheDocument();
      expect(screen.queryByText("Sale")).not.toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("links to correct game detail page", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      const link = screen.getByRole("link");
      expect(link).toHaveAttribute("href", "/games/game-1");
    });

    it("uses different game ID in link", () => {
      renderWithProviders(<GameCard {...defaultProps} id="game-42" />);

      const link = screen.getByRole("link");
      expect(link).toHaveAttribute("href", "/games/game-42");
    });
  });

  describe("Accessibility", () => {
    it("has proper alt text for game image", () => {
      renderWithProviders(<GameCard {...defaultProps} name="Test Game" />);

      const image = screen.getByAltText("Test Game");
      expect(image).toBeInTheDocument();
    });

    it("has accessible link structure", () => {
      renderWithProviders(<GameCard {...defaultProps} />);

      const link = screen.getByRole("link");
      expect(link).toHaveAttribute("href", "/games/game-1");
      expect(link).toHaveClass("text-decoration-none");
    });
  });

  describe("Optional Fields Handling", () => {
    it("handles missing imageUrl gracefully", () => {
      renderWithProviders(<GameCard {...defaultProps} imageUrl={undefined} />);

      const image = screen.getByAltText("Catan");
      expect(image).toHaveAttribute("src", "/placeholder-game.png");
    });

    it("handles missing averageRating gracefully", () => {
      renderWithProviders(
        <GameCard {...defaultProps} averageRating={undefined} />
      );

      // Should not crash and should not display rating stars or numbers
      expect(screen.queryByTestId("game-rating")).not.toBeInTheDocument();
      // The price should still be there, just not the rating
      expect(screen.getByText("$44.99")).toBeInTheDocument();
    });

    it("handles zero price correctly", () => {
      renderWithProviders(<GameCard {...defaultProps} price={0} />);

      expect(screen.getByText("$0.00")).toBeInTheDocument();
    });
  });
});