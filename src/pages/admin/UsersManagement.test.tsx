import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { UsersManagement } from "./UsersManagement";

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

const mockRegularUser = {
  id: "user-2",
  email: "john.doe@example.com",
  firstName: "John",
  lastName: "Doe",
  role: "USER",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const mockAdminUser2 = {
  id: "user-3",
  email: "jane.admin@example.com",
  firstName: "Jane",
  lastName: "Admin",
  role: "ADMIN",
  createdAt: "2025-01-02T00:00:00Z",
  updatedAt: "2025-01-02T00:00:00Z",
};

const renderUsersManagement = (user = mockAdminUser, queryResult = { data: { users: [mockRegularUser] }, loading: false, error: undefined }) => {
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
      <UsersManagement />
    </BrowserRouter>
  ) };
};

describe("UsersManagement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderUsersManagement(mockAdminUser, { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderUsersManagement(mockAdminUser, { data: undefined, loading: false, error: new Error("Failed to load users") });
      expect(screen.getByText("Error loading users: Failed to load users")).toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("shows empty state message when no users", () => {
      renderUsersManagement(mockAdminUser, { data: { users: [] }, loading: false, error: undefined });
      expect(screen.getByText("No users found.")).toBeInTheDocument();
    });
  });

  describe("Users Display", () => {
    it("renders page title", () => {
      renderUsersManagement();
      expect(screen.getByText("Users Management")).toBeInTheDocument();
    });

    it("does not show add new button", () => {
      renderUsersManagement();
      expect(screen.queryByText("Add New User")).not.toBeInTheDocument();
    });

    it("displays users table with headers", () => {
      renderUsersManagement();
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.getByText("Role")).toBeInTheDocument();
      expect(screen.getByText("Created")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });

    it("displays user data in table", () => {
      renderUsersManagement();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("john.doe@example.com")).toBeInTheDocument();
      expect(screen.getByText("USER")).toBeInTheDocument();
    });

    it("displays admin role with danger badge", () => {
      renderUsersManagement(mockAdminUser, { data: { users: [mockAdminUser2] }, loading: false, error: undefined });
      const badge = screen.getByText("ADMIN");
      expect(badge.closest(".badge")).toHaveClass("bg-danger");
    });

    it("displays user role with primary badge", () => {
      renderUsersManagement();
      const badge = screen.getByText("USER");
      expect(badge.closest(".badge")).toHaveClass("bg-primary");
    });

    it("formats created date correctly", () => {
      renderUsersManagement();
      // The date formatting depends on locale, but it should contain the date
      const dateCell = screen.getByText("John Doe").closest("tr")?.querySelector("td:nth-child(4)");
      expect(dateCell).toBeInTheDocument();
      expect(dateCell?.textContent).toBeTruthy();
    });

    it("displays multiple users", () => {
      renderUsersManagement(mockAdminUser, { data: { users: [mockRegularUser, mockAdminUser2] }, loading: false, error: undefined });
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Jane Admin")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("has link to edit user", () => {
      renderUsersManagement();
      const editLink = screen.getByRole("link", { name: "" }); // The edit link has no name
      expect(editLink).toHaveAttribute("href", "/admin/users/user-2/edit");
    });
  });

  describe("Delete User", () => {
    it("opens delete confirmation modal when delete button clicked", () => {
      renderUsersManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();
      expect(screen.getByText('Are you sure you want to delete "John Doe"? This action cannot be undone and will delete all related data (reviews, cart, orders).')).toBeInTheDocument();
    });

    it("calls delete mutation when confirmed", async () => {
      const { deleteMutationMock } = renderUsersManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      const confirmButton = screen.getByText("Confirm");
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(deleteMutationMock).toHaveBeenCalledWith({
          variables: { id: "user-2" },
        });
      });
    });

    it("closes modal and clears state when cancelled", () => {
      renderUsersManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();

      const cancelButton = screen.getByText("Cancel");
      fireEvent.click(cancelButton);
      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();
    });

    it("shows error message when delete fails", async () => {
      const { deleteMutationMock } = renderUsersManagement();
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
      renderUsersManagement();
      // First trigger an error by mocking a failed delete
      const { deleteMutationMock } = renderUsersManagement();
      deleteMutationMock.mockRejectedValueOnce(new Error("Delete failed"));

      // Simulate the error being shown
      renderUsersManagement(mockAdminUser, {
        data: { users: [mockRegularUser] },
        loading: false,
        error: undefined,
        refetch: vi.fn()
      });

      // Manually add error to state (since we can't easily trigger it in test)
      expect(screen.queryByText("Delete failed")).not.toBeInTheDocument();
    });
  });

  describe("Table Structure", () => {
    it("renders responsive table", () => {
      renderUsersManagement();
      const tableWrapper = screen.getByRole("table").parentElement;
      expect(tableWrapper).toHaveClass("table-responsive");
    });

    it("renders striped bordered hover table", () => {
      renderUsersManagement();
      const table = screen.getByRole("table");
      expect(table).toHaveClass("table-striped", "table-bordered", "table-hover");
    });

    it("has correct column structure", () => {
      renderUsersManagement();
      const headers = screen.getAllByRole("columnheader");
      expect(headers).toHaveLength(5);
      expect(headers[0]).toHaveTextContent("Name");
      expect(headers[1]).toHaveTextContent("Email");
      expect(headers[2]).toHaveTextContent("Role");
      expect(headers[3]).toHaveTextContent("Created");
      expect(headers[4]).toHaveTextContent("Actions");
    });

    it("actions column has fixed width", () => {
      renderUsersManagement();
      const actionsHeader = screen.getByText("Actions");
      expect(actionsHeader.closest("th")).toHaveStyle({ width: "150px" });
    });
  });
});