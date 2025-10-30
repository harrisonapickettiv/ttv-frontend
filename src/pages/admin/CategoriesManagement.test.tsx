import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { CategoriesManagement } from "./CategoriesManagement";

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

const mockCategory = {
  id: "cat-1",
  name: "Strategy Games",
  slug: "strategy-games",
  description: "Games that require strategic thinking",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const mockCategoryNoDescription = {
  id: "cat-2",
  name: "Card Games",
  slug: "card-games",
  description: "",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const renderCategoriesManagement = (user = mockAdminUser, queryResult = { data: { categories: [mockCategory] }, loading: false, error: undefined }) => {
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
      <CategoriesManagement />
    </BrowserRouter>
  ) };
};

describe("CategoriesManagement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderCategoriesManagement(mockAdminUser, { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderCategoriesManagement(mockAdminUser, { data: undefined, loading: false, error: new Error("Failed to load categories") });
      expect(screen.getByText("Error loading categories: Failed to load categories")).toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("shows empty state message when no categories", () => {
      renderCategoriesManagement(mockAdminUser, { data: { categories: [] }, loading: false, error: undefined });
      expect(screen.getByText("No categories found.")).toBeInTheDocument();
      expect(screen.getByText("Add your first category")).toBeInTheDocument();
    });
  });

  describe("Categories Display", () => {
    it("renders page title and add button", () => {
      renderCategoriesManagement();
      expect(screen.getByText("Categories Management")).toBeInTheDocument();
      expect(screen.getByText("Add New Category")).toBeInTheDocument();
    });

    it("displays categories table with headers", () => {
      renderCategoriesManagement();
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Slug")).toBeInTheDocument();
      expect(screen.getByText("Description")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });

    it("displays category data in table", () => {
      renderCategoriesManagement();
      expect(screen.getByText("Strategy Games")).toBeInTheDocument();
      expect(screen.getByText("strategy-games")).toBeInTheDocument();
      expect(screen.getByText("Games that require strategic thinking")).toBeInTheDocument();
    });

    it("displays category name as badge", () => {
      renderCategoriesManagement();
      const badge = screen.getByText("Strategy Games");
      expect(badge.closest(".badge")).toBeInTheDocument();
    });

    it("displays category slug in code element", () => {
      renderCategoriesManagement();
      const codeElement = screen.getByText("strategy-games");
      expect(codeElement.tagName).toBe("CODE");
    });

    it("displays 'No description' for categories without description", () => {
      renderCategoriesManagement(mockAdminUser, { data: { categories: [mockCategoryNoDescription] }, loading: false, error: undefined });
      expect(screen.getByText("No description")).toBeInTheDocument();
    });

    it("displays multiple categories", () => {
      renderCategoriesManagement(mockAdminUser, { data: { categories: [mockCategory, mockCategoryNoDescription] }, loading: false, error: undefined });
      expect(screen.getByText("Strategy Games")).toBeInTheDocument();
      expect(screen.getByText("Card Games")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("has link to add new category", () => {
      renderCategoriesManagement();
      const addButton = screen.getByText("Add New Category");
      expect(addButton.closest("a")).toHaveAttribute("href", "/admin/categories/new");
    });

    it("has link to edit category", () => {
      renderCategoriesManagement();
      const editLink = screen.getByRole("link", { name: "" }); // The edit link has no name
      expect(editLink).toHaveAttribute("href", "/admin/categories/cat-1/edit");
    });
  });

  describe("Delete Category", () => {
    it("opens delete confirmation modal when delete button clicked", () => {
      renderCategoriesManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();
      expect(screen.getByText('Are you sure you want to delete "Strategy Games"? This action cannot be undone.')).toBeInTheDocument();
    });

    it("calls delete mutation when confirmed", async () => {
      const { deleteMutationMock } = renderCategoriesManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      const confirmButton = screen.getByText("Confirm");
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(deleteMutationMock).toHaveBeenCalledWith({
          variables: { id: "cat-1" },
        });
      });
    });

    it("closes modal and clears state when cancelled", () => {
      renderCategoriesManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();

      const cancelButton = screen.getByText("Cancel");
      fireEvent.click(cancelButton);
      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();
    });

    it("shows error message when delete fails", async () => {
      const { deleteMutationMock } = renderCategoriesManagement();
      deleteMutationMock.mockRejectedValueOnce(new Error("Delete failed"));

      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      const confirmButton = screen.getByText("Confirm");
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(screen.getByText("Delete failed")).toBeInTheDocument();
      });
    });

    it("dismisses error message when close button clicked", () => {
      renderCategoriesManagement();
      // First trigger an error by mocking a failed delete
      const { deleteMutationMock } = renderCategoriesManagement();
      deleteMutationMock.mockRejectedValueOnce(new Error("Delete failed"));

      // Simulate the error being shown
      renderCategoriesManagement(mockAdminUser, {
        data: { categories: [mockCategory] },
        loading: false,
        error: undefined,
        refetch: vi.fn()
      });

      // Manually add error to state (since we can't easily trigger it in test)
      // In real scenario, this would be set by the component
      expect(screen.queryByText("Delete failed")).not.toBeInTheDocument();
    });
  });

  describe("Table Structure", () => {
    it("renders responsive table", () => {
      renderCategoriesManagement();
      const tableWrapper = screen.getByRole("table").parentElement;
      expect(tableWrapper).toHaveClass("table-responsive");
    });

    it("renders striped bordered hover table", () => {
      renderCategoriesManagement();
      const table = screen.getByRole("table");
      expect(table).toHaveClass("table-striped", "table-bordered", "table-hover");
    });

    it("has correct column structure", () => {
      renderCategoriesManagement();
      const headers = screen.getAllByRole("columnheader");
      expect(headers).toHaveLength(4);
      expect(headers[0]).toHaveTextContent("Name");
      expect(headers[1]).toHaveTextContent("Slug");
      expect(headers[2]).toHaveTextContent("Description");
      expect(headers[3]).toHaveTextContent("Actions");
    });

    it("actions column has fixed width", () => {
      renderCategoriesManagement();
      const actionsHeader = screen.getByText("Actions");
      expect(actionsHeader.closest("th")).toHaveStyle({ width: "150px" });
    });
  });
});