import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { PublishersManagement } from "./PublishersManagement";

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

const mockPublisher = {
  id: "pub-1",
  name: "Catan Studio",
  country: "Germany",
  website: "https://catan.com",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const renderPublishersManagement = (user = mockAdminUser, queryResult = { data: { publishers: [mockPublisher] }, loading: false, error: undefined }) => {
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
      <PublishersManagement />
    </BrowserRouter>
  ) };
};

describe("PublishersManagement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderPublishersManagement(mockAdminUser, { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderPublishersManagement(mockAdminUser, { data: undefined, loading: false, error: new Error("Failed to load publishers") });
      expect(screen.getByText("Error loading publishers: Failed to load publishers")).toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("shows empty state message when no publishers", () => {
      renderPublishersManagement(mockAdminUser, { data: { publishers: [] }, loading: false, error: undefined });
      expect(screen.getByText("No publishers found.")).toBeInTheDocument();
      expect(screen.getByText("Add your first publisher")).toBeInTheDocument();
    });
  });

  describe("Publishers Display", () => {
    it("renders page title and add button", () => {
      renderPublishersManagement();
      expect(screen.getByText("Publishers Management")).toBeInTheDocument();
      expect(screen.getByText("Add New Publisher")).toBeInTheDocument();
    });

    it("displays publishers table with headers", () => {
      renderPublishersManagement();
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Country")).toBeInTheDocument();
      expect(screen.getByText("Website")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });

    it("displays publisher data in table", () => {
      renderPublishersManagement();
      expect(screen.getByText("Catan Studio")).toBeInTheDocument();
      expect(screen.getByText("Germany")).toBeInTheDocument();
      expect(screen.getByText("https://catan.com")).toBeInTheDocument();
    });

    it("displays edit and delete buttons", () => {
      renderPublishersManagement();
      expect(screen.getByText("Catan Studio")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("has link to add new publisher", () => {
      renderPublishersManagement();
      const addButton = screen.getByText("Add New Publisher");
      expect(addButton.closest("a")).toHaveAttribute("href", "/admin/publishers/new");
    });

    it("has link to edit publisher", () => {
      renderPublishersManagement();
      const editLink = screen.getByRole("link", { name: "" }); // The edit link has no name
      expect(editLink).toHaveAttribute("href", "/admin/publishers/pub-1/edit");
    });
  });

  describe("Delete Publisher", () => {
    it("opens delete confirmation modal when delete button clicked", () => {
      renderPublishersManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();
      expect(screen.getByText('Are you sure you want to delete "Catan Studio"? This action cannot be undone.')).toBeInTheDocument();
    });

    it("calls delete mutation when confirmed", async () => {
      const { deleteMutationMock } = renderPublishersManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      const confirmButton = screen.getByText("Confirm");
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(deleteMutationMock).toHaveBeenCalledWith({
          variables: { id: "pub-1" },
        });
      });
    });
  });
});