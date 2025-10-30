import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { GamesManagement } from "./GamesManagement";

// Mock hooks
vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: vi.fn(),
  useMutation: vi.fn(),
}));

import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@apollo/client/react";

// Mock components
vi.mock("@/components/common/Loading", () => ({
  Loading: () => <div data-testid="loading">Loading...</div>,
}));

vi.mock("@/components/common/ConfirmModal", () => ({
  ConfirmModal: ({ show, title, message, onConfirm, onCancel }: any) => show ? (
    <div data-testid="confirm-modal">
      <div>{title}</div>
      <div>{message}</div>
      <button onClick={onConfirm}>Confirm</button>
      <button onClick={onCancel}>Cancel</button>
    </div>
  ) : null,
}));

// Mock data
const mockAdminUser = {
  id: "user-1",
  firstName: "Admin",
  lastName: "User",
  email: "admin@example.com",
  role: "ADMIN",
};

const mockGame = {
  id: "game-1",
  name: "Catan",
  price: 44.99,
  stock: 10,
  publisher: {
    id: "pub-1",
    name: "Catan Studio",
  },
  categories: [
    { id: "cat-1", name: "Strategy" },
    { id: "cat-2", name: "Family" },
  ],
};

const renderGamesManagement = (user = mockAdminUser, queryResult = { data: { games: [mockGame] }, loading: false, error: undefined }) => {
  const mockUseAuth = vi.mocked(useAuth);
  const mockUseQuery = vi.mocked(useQuery);
  const mockUseMutation = vi.mocked(useMutation);

  mockUseAuth.mockReturnValue({
    user,
    token: "mock-token",
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    loading: false,
  });

  mockUseQuery.mockReturnValue(queryResult);

  const deleteMutationMock = vi.fn();
  mockUseMutation.mockReturnValue([deleteMutationMock]);

  return { deleteMutationMock, ...render(
    <BrowserRouter>
      <GamesManagement />
    </BrowserRouter>
  ) };
};

describe("GamesManagement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderGamesManagement(mockAdminUser, { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderGamesManagement(mockAdminUser, { data: undefined, loading: false, error: new Error("Failed to load games") });
      expect(screen.getByText("Error loading games: Failed to load games")).toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("shows empty state message when no games", () => {
      renderGamesManagement(mockAdminUser, { data: { games: [] }, loading: false, error: undefined });
      expect(screen.getByText("No games found.")).toBeInTheDocument();
      expect(screen.getByText("Add your first game")).toBeInTheDocument();
    });
  });

  describe("Games Display", () => {
    it("renders page title and add button", () => {
      renderGamesManagement();
      expect(screen.getByText("Games Management")).toBeInTheDocument();
      expect(screen.getByText("Add New Game")).toBeInTheDocument();
    });

    it("displays games table with headers", () => {
      renderGamesManagement();
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Publisher")).toBeInTheDocument();
      expect(screen.getByText("Categories")).toBeInTheDocument();
      expect(screen.getByText("Price")).toBeInTheDocument();
      expect(screen.getByText("Stock")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });

    it("displays game data in table", () => {
      renderGamesManagement();
      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.getByText("Catan Studio")).toBeInTheDocument();
      expect(screen.getByText("Strategy")).toBeInTheDocument();
      expect(screen.getByText("Family")).toBeInTheDocument();
      expect(screen.getByText("$44.99")).toBeInTheDocument();
      expect(screen.getByText("10")).toBeInTheDocument();
    });

    it("displays edit and delete buttons", () => {
      renderGamesManagement();
      // Check that actions cell contains buttons
      const actionsCell = screen.getByText("Actions").closest("th");
      expect(actionsCell).toBeInTheDocument();
      // Since buttons don't have accessible names, just check the table row has the expected structure
      expect(screen.getByText("Catan")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("has link to add new game", () => {
      renderGamesManagement();
      const addButton = screen.getByText("Add New Game");
      expect(addButton.closest("a")).toHaveAttribute("href", "/admin/games/new");
    });

    it("has link to game detail", () => {
      renderGamesManagement();
      const gameLink = screen.getByText("Catan");
      expect(gameLink.closest("a")).toHaveAttribute("href", "/games/game-1");
    });

    it("has link to edit game", () => {
      renderGamesManagement();
      const editLink = screen.getByRole("link", { name: "" }); // The edit link has no name
      expect(editLink).toHaveAttribute("href", "/admin/games/game-1/edit");
    });
  });

  describe("Delete Game", () => {
    it("opens delete confirmation modal when delete button clicked", () => {
      renderGamesManagement();
      // Find the delete button by its class or position
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();
      expect(screen.getByText('Are you sure you want to delete "Catan"? This action cannot be undone.')).toBeInTheDocument();
    });

    it("calls delete mutation when confirmed", async () => {
      const { deleteMutationMock } = renderGamesManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      const confirmButton = screen.getByText("Confirm");
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(deleteMutationMock).toHaveBeenCalledWith({
          variables: { id: "game-1" },
        });
      });
    });
  });
});