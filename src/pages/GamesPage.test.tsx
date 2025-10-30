import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { GamesPage } from "./GamesPage";

// Mock games data matching the component interface
const mockGames = [
  {
    id: "game-1",
    name: "Catan",
    price: 44.99,
    imageUrl: "https://example.com/catan.jpg",
    minPlayers: 3,
    maxPlayers: 4,
    playtime: 60,
    averageRating: 4.5,
  },
  {
    id: "game-2",
    name: "Ticket to Ride",
    price: 54.99,
    imageUrl: "https://example.com/ticket.jpg",
    minPlayers: 2,
    maxPlayers: 5,
    playtime: 45,
    averageRating: 4.2,
  },
  {
    id: "game-3",
    name: "Pandemic",
    price: 39.99,
    imageUrl: null,
    minPlayers: 2,
    maxPlayers: 4,
    playtime: 45,
    averageRating: null,
  },
];

// Mock Apollo Client
vi.mock("@apollo/client/react", () => ({
  useQuery: vi.fn(),
}));

import { useQuery } from "@apollo/client/react";

const renderGamesPage = (mockData?: { games: typeof mockGames }, loading = false, error?: Error) => {
  const mockUseQuery = vi.mocked(useQuery);
  mockUseQuery.mockReturnValue({
    data: mockData,
    loading,
    error,
  });

  return render(
    <BrowserRouter>
      <GamesPage />
    </BrowserRouter>
  );
};

describe("GamesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Initial Render", () => {
    it("renders page title", () => {
      renderGamesPage();
      expect(screen.getByText("Browse Games")).toBeInTheDocument();
    });

    it("renders search input", () => {
      renderGamesPage();
      expect(
        screen.getByPlaceholderText("Search games...")
      ).toBeInTheDocument();
    });

    it("renders sort select", () => {
      renderGamesPage();
      expect(screen.getByDisplayValue("Sort by Name")).toBeInTheDocument();
    });

    it("shows loading skeleton when loading", () => {
      renderGamesPage(undefined, true);
      // Should show skeleton loading state
      expect(document.querySelector(".skeleton")).toBeInTheDocument();
    });
  });

  describe("Data Loading", () => {
    it("renders games after loading", () => {
      renderGamesPage({ games: mockGames });

      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.getByText("Ticket to Ride")).toBeInTheDocument();
      expect(screen.getByText("Pandemic")).toBeInTheDocument();
    });

    it("displays game prices correctly", () => {
      renderGamesPage({ games: mockGames });

      expect(screen.getByText("$44.99")).toBeInTheDocument();
      expect(screen.getByText("$54.99")).toBeInTheDocument();
      expect(screen.getByText("$39.99")).toBeInTheDocument();
    });

    it("renders game cards with correct props", () => {
      renderGamesPage({ games: mockGames });

      // Check that GameCard components receive correct props
      const catanCard = screen.getByText("Catan").closest("a");
      expect(catanCard).toHaveAttribute("href", "/games/game-1");
    });
  });

  describe("Search Functionality", () => {
    it("filters games by search term", async () => {
      const user = userEvent.setup();
      renderGamesPage({ games: mockGames });

      const searchInput = screen.getByPlaceholderText("Search games...");
      await user.type(searchInput, "catan");

      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.queryByText("Ticket to Ride")).not.toBeInTheDocument();
      expect(screen.queryByText("Pandemic")).not.toBeInTheDocument();
    });

    it("shows all games when search is cleared", async () => {
      const user = userEvent.setup();
      renderGamesPage({ games: mockGames });

      const searchInput = screen.getByPlaceholderText("Search games...");
      await user.type(searchInput, "catan");
      await user.clear(searchInput);

      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.getByText("Ticket to Ride")).toBeInTheDocument();
      expect(screen.getByText("Pandemic")).toBeInTheDocument();
    });

    it("shows empty state when no games match search", async () => {
      const user = userEvent.setup();
      renderGamesPage({ games: mockGames });

      const searchInput = screen.getByPlaceholderText("Search games...");
      await user.type(searchInput, "nonexistent");

      expect(screen.getByText("No games found")).toBeInTheDocument();
      expect(screen.getByText("Try adjusting your search")).toBeInTheDocument();
    });
  });

  describe("Sorting Functionality", () => {
    it("sorts by name by default", () => {
      renderGamesPage({ games: mockGames });

      // Games should be sorted alphabetically: Catan, Pandemic, Ticket to Ride
      const gameLinks = screen.getAllByRole("link");
      expect(gameLinks[0]).toHaveAttribute("href", "/games/game-1"); // Catan
      expect(gameLinks[1]).toHaveAttribute("href", "/games/game-3"); // Pandemic
      expect(gameLinks[2]).toHaveAttribute("href", "/games/game-2"); // Ticket to Ride
    });

    it("sorts by price low to high", async () => {
      const user = userEvent.setup();
      renderGamesPage({ games: mockGames });

      const sortSelect = screen.getByDisplayValue("Sort by Name");
      await user.selectOptions(sortSelect, "price-asc");

      // Should be sorted by price: Pandemic ($39.99), Catan ($44.99), Ticket to Ride ($54.99)
      const gameLinks = screen.getAllByRole("link");
      expect(gameLinks[0]).toHaveAttribute("href", "/games/game-3"); // Pandemic
      expect(gameLinks[1]).toHaveAttribute("href", "/games/game-1"); // Catan
      expect(gameLinks[2]).toHaveAttribute("href", "/games/game-2"); // Ticket to Ride
    });

    it("sorts by price high to low", async () => {
      const user = userEvent.setup();
      renderGamesPage({ games: mockGames });

      const sortSelect = screen.getByDisplayValue("Sort by Name");
      await user.selectOptions(sortSelect, "price-desc");

      // Should be sorted by price desc: Ticket to Ride ($54.99), Catan ($44.99), Pandemic ($39.99)
      const gameLinks = screen.getAllByRole("link");
      expect(gameLinks[0]).toHaveAttribute("href", "/games/game-2"); // Ticket to Ride
      expect(gameLinks[1]).toHaveAttribute("href", "/games/game-1"); // Catan
      expect(gameLinks[2]).toHaveAttribute("href", "/games/game-3"); // Pandemic
    });

    it("sorts by rating", async () => {
      const user = userEvent.setup();
      renderGamesPage({ games: mockGames });

      const sortSelect = screen.getByDisplayValue("Sort by Name");
      await user.selectOptions(sortSelect, "rating");

      // Should be sorted by rating desc: Catan (4.5), Ticket to Ride (4.2), Pandemic (null)
      const gameLinks = screen.getAllByRole("link");
      expect(gameLinks[0]).toHaveAttribute("href", "/games/game-1"); // Catan
      expect(gameLinks[1]).toHaveAttribute("href", "/games/game-2"); // Ticket to Ride
      expect(gameLinks[2]).toHaveAttribute("href", "/games/game-3"); // Pandemic
    });
  });

  describe("Error Handling", () => {
    it("displays error message when query fails", () => {
      renderGamesPage(undefined, false, new Error("Failed to fetch games"));

      expect(
        screen.getByText("Error loading games: Failed to fetch games")
      ).toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("shows empty state when no games", () => {
      renderGamesPage({ games: [] });

      expect(screen.getByText("No games found")).toBeInTheDocument();
      expect(screen.getByText("Try adjusting your search")).toBeInTheDocument();
    });
  });
});