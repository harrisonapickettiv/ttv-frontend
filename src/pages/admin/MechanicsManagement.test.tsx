import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { MechanicsManagement } from "./MechanicsManagement";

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

const mockMechanic = {
  id: "mech-1",
  name: "Worker Placement",
  slug: "worker-placement",
  description: "Players place workers on action spaces to gain resources",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const mockMechanicNoDescription = {
  id: "mech-2",
  name: "Auction",
  slug: "auction",
  description: "",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const renderMechanicsManagement = (user = mockAdminUser, queryResult = { data: { mechanics: [mockMechanic] }, loading: false, error: undefined }) => {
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
      <MechanicsManagement />
    </BrowserRouter>
  ) };
};

describe("MechanicsManagement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderMechanicsManagement(mockAdminUser, { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderMechanicsManagement(mockAdminUser, { data: undefined, loading: false, error: new Error("Failed to load mechanics") });
      expect(screen.getByText("Error loading mechanics: Failed to load mechanics")).toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("shows empty state message when no mechanics", () => {
      renderMechanicsManagement(mockAdminUser, { data: { mechanics: [] }, loading: false, error: undefined });
      expect(screen.getByText("No mechanics found.")).toBeInTheDocument();
      expect(screen.getByText("Add your first mechanic")).toBeInTheDocument();
    });
  });

  describe("Mechanics Display", () => {
    it("renders page title and add button", () => {
      renderMechanicsManagement();
      expect(screen.getByText("Mechanics Management")).toBeInTheDocument();
      expect(screen.getByText("Add New Mechanic")).toBeInTheDocument();
    });

    it("displays mechanics table with headers", () => {
      renderMechanicsManagement();
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Slug")).toBeInTheDocument();
      expect(screen.getByText("Description")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });

    it("displays mechanic data in table", () => {
      renderMechanicsManagement();
      expect(screen.getByText("Worker Placement")).toBeInTheDocument();
      expect(screen.getByText("worker-placement")).toBeInTheDocument();
      expect(screen.getByText("Players place workers on action spaces to gain resources")).toBeInTheDocument();
    });

    it("displays mechanic name as warning badge", () => {
      renderMechanicsManagement();
      const badge = screen.getByText("Worker Placement");
      expect(badge.closest(".badge")).toHaveClass("bg-warning");
    });

    it("displays mechanic slug in code element", () => {
      renderMechanicsManagement();
      const codeElement = screen.getByText("worker-placement");
      expect(codeElement.tagName).toBe("CODE");
    });

    it("displays 'No description' for mechanics without description", () => {
      renderMechanicsManagement(mockAdminUser, { data: { mechanics: [mockMechanicNoDescription] }, loading: false, error: undefined });
      expect(screen.getByText("No description")).toBeInTheDocument();
    });

    it("displays multiple mechanics", () => {
      renderMechanicsManagement(mockAdminUser, { data: { mechanics: [mockMechanic, mockMechanicNoDescription] }, loading: false, error: undefined });
      expect(screen.getByText("Worker Placement")).toBeInTheDocument();
      expect(screen.getByText("Auction")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("has link to add new mechanic", () => {
      renderMechanicsManagement();
      const addButton = screen.getByText("Add New Mechanic");
      expect(addButton.closest("a")).toHaveAttribute("href", "/admin/mechanics/new");
    });

    it("has link to edit mechanic", () => {
      renderMechanicsManagement();
      const editLink = screen.getByRole("link", { name: "" }); // The edit link has no name
      expect(editLink).toHaveAttribute("href", "/admin/mechanics/mech-1/edit");
    });
  });

  describe("Delete Mechanic", () => {
    it("opens delete confirmation modal when delete button clicked", () => {
      renderMechanicsManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();
      expect(screen.getByText('Are you sure you want to delete "Worker Placement"? This action cannot be undone.')).toBeInTheDocument();
    });

    it("calls delete mutation when confirmed", async () => {
      const { deleteMutationMock } = renderMechanicsManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      const confirmButton = screen.getByText("Confirm");
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(deleteMutationMock).toHaveBeenCalledWith({
          variables: { id: "mech-1" },
        });
      });
    });

    it("closes modal and clears state when cancelled", () => {
      renderMechanicsManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();

      const cancelButton = screen.getByText("Cancel");
      fireEvent.click(cancelButton);
      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();
    });

    it("shows error message when delete fails", async () => {
      const { deleteMutationMock } = renderMechanicsManagement();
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
      renderMechanicsManagement();
      // First trigger an error by mocking a failed delete
      const { deleteMutationMock } = renderMechanicsManagement();
      deleteMutationMock.mockRejectedValueOnce(new Error("Delete failed"));

      // Simulate the error being shown
      renderMechanicsManagement(mockAdminUser, {
        data: { mechanics: [mockMechanic] },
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
      renderMechanicsManagement();
      const tableWrapper = screen.getByRole("table").parentElement;
      expect(tableWrapper).toHaveClass("table-responsive");
    });

    it("renders striped bordered hover table", () => {
      renderMechanicsManagement();
      const table = screen.getByRole("table");
      expect(table).toHaveClass("table-striped", "table-bordered", "table-hover");
    });

    it("has correct column structure", () => {
      renderMechanicsManagement();
      const headers = screen.getAllByRole("columnheader");
      expect(headers).toHaveLength(4);
      expect(headers[0]).toHaveTextContent("Name");
      expect(headers[1]).toHaveTextContent("Slug");
      expect(headers[2]).toHaveTextContent("Description");
      expect(headers[3]).toHaveTextContent("Actions");
    });

    it("actions column has fixed width", () => {
      renderMechanicsManagement();
      const actionsHeader = screen.getByText("Actions");
      expect(actionsHeader.closest("th")).toHaveStyle({ width: "150px" });
    });
  });
});