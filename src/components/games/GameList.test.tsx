import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GameList } from "./GameList";
import { renderWithProviders } from "@/test/utils";

// Mock games that match the GameList interface
const mockGames = [
  {
    id: "game-1",
    name: "Catan",
    description: "Trade, build, settle",
    minPlayers: 3,
    maxPlayers: 4,
    playtime: 60,
    price: 44.99,
    stock: 10,
    imageUrl: "https://example.com/catan.jpg",
    averageRating: 4.5,
    reviewCount: 25,
    publisher: {
      id: "pub-1",
      name: "Catan Studio",
    },
    categories: [
      {
        id: "cat-1",
        name: "Strategy",
        slug: "strategy",
      },
    ],
  },
  {
    id: "game-2",
    name: "Ticket to Ride",
    description: "Cross-country train adventure",
    minPlayers: 2,
    maxPlayers: 5,
    playtime: 45,
    price: 54.99,
    stock: 5,
    imageUrl: "https://example.com/ticket.jpg",
    averageRating: 4.2,
    reviewCount: 18,
    publisher: {
      id: "pub-2",
      name: "Days of Wonder",
    },
    categories: [
      {
        id: "cat-1",
        name: "Strategy",
        slug: "strategy",
      },
    ],
  },
];

describe("GameList", () => {
  describe("With Games", () => {
    it("renders multiple GameCard components", () => {
      renderWithProviders(<GameList games={mockGames} />);

      // Should render both game names
      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.getByText("Ticket to Ride")).toBeInTheDocument();
    });

    it("passes correct props to GameCard components", () => {
      renderWithProviders(<GameList games={mockGames} />);

      // Check first game props
      expect(screen.getByText("$44.99")).toBeInTheDocument();
      expect(screen.getByText("3-4")).toBeInTheDocument(); // Player count range
      expect(screen.getByText("60 min")).toBeInTheDocument(); // Playtime
      expect(screen.getByText("4.5")).toBeInTheDocument(); // Rating

      // Check second game props
      expect(screen.getByText("$54.99")).toBeInTheDocument();
      expect(screen.getByText("2-5")).toBeInTheDocument(); // Player count range
      expect(screen.getByText("45 min")).toBeInTheDocument(); // Playtime
      expect(screen.getByText("4.2")).toBeInTheDocument(); // Rating
    });

    it("renders correct number of cards", () => {
      renderWithProviders(<GameList games={mockGames} />);

      // Should have 2 game cards
      const gameCards = screen.getAllByRole("link");
      expect(gameCards).toHaveLength(2);
    });

    it("renders cards in responsive grid layout", () => {
      const { container } = renderWithProviders(<GameList games={mockGames} />);

      // Should have row with responsive classes
      const row = container.querySelector(".row");
      expect(row).toBeInTheDocument();
      expect(row).toHaveClass("row-cols-1");
      expect(row).toHaveClass("row-cols-md-2");
      expect(row).toHaveClass("row-cols-lg-3");
      expect(row).toHaveClass("row-cols-xl-4");

      // Should have columns (Bootstrap uses g-4 for gap, not col- classes)
      const cols = container.querySelectorAll(".col");
      expect(cols).toHaveLength(2);
    });

    it("handles games with null imageUrl", () => {
      const gamesWithNullImage = [
        {
          ...mockGames[0],
          imageUrl: null,
        },
      ];

      renderWithProviders(<GameList games={gamesWithNullImage} />);

      // Should render with placeholder image
      const image = screen.getByAltText("Catan");
      expect(image).toHaveAttribute("src", "/placeholder-game.png");
    });

    it("handles games with null averageRating", () => {
      const gamesWithNullRating = [
        {
          ...mockGames[0],
          averageRating: null,
        },
      ];

      renderWithProviders(<GameList games={gamesWithNullRating} />);

      // Should render without rating
      expect(screen.queryByTestId("game-rating")).not.toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("shows empty state when no games", () => {
      renderWithProviders(<GameList games={[]} />);

      expect(screen.getByText("No games found")).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("No games found");
    });

    it("does not render grid when no games", () => {
      const { container } = renderWithProviders(<GameList games={[]} />);

      const row = container.querySelector(".row");
      expect(row).not.toBeInTheDocument();
    });

    it("renders empty state with proper styling", () => {
      const { container } = renderWithProviders(<GameList games={[]} />);

      const emptyDiv = container.querySelector(".text-center.py-5");
      expect(emptyDiv).toBeInTheDocument();
    });
  });

  describe("Single Game", () => {
    it("renders single game correctly", () => {
      renderWithProviders(<GameList games={[mockGames[0]]} />);

      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.getAllByRole("link")).toHaveLength(1);
    });
  });

  describe("Large Game List", () => {
    it("handles many games efficiently", () => {
      // Create 10 games
      const manyGames = Array.from({ length: 10 }, (_, i) => ({
        ...mockGames[0],
        id: `game-${i}`,
        name: `Game ${i}`,
      }));

      renderWithProviders(<GameList games={manyGames} />);

      // Should render all games
      expect(screen.getAllByRole("link")).toHaveLength(10);

      // Should have proper grid layout
      const { container } = renderWithProviders(<GameList games={manyGames} />);
      const cols = container.querySelectorAll('.col');
      expect(cols).toHaveLength(10);
    });
  });
});