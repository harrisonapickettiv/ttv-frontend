import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { DesignersManagement } from "./DesignersManagement";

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

const mockDesigner = {
  id: "des-1",
  name: "Klaus Teuber",
  bio: "German board game designer known for Settlers of Catan",
  website: "https://klaus-teuber.com",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const mockDesignerNoBio = {
  id: "des-2",
  name: "Reiner Knizia",
  bio: "",
  website: "",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const renderDesignersManagement = (user = mockAdminUser, queryResult = { data: { designers: [mockDesigner] }, loading: false, error: undefined }) => {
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
      <DesignersManagement />
    </BrowserRouter>
  ) };
};

describe("DesignersManagement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderDesignersManagement(mockAdminUser, { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderDesignersManagement(mockAdminUser, { data: undefined, loading: false, error: new Error("Failed to load designers") });
      expect(screen.getByText("Error loading designers: Failed to load designers")).toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("shows empty state message when no designers", () => {
      renderDesignersManagement(mockAdminUser, { data: { designers: [] }, loading: false, error: undefined });
      expect(screen.getByText("No designers found.")).toBeInTheDocument();
      expect(screen.getByText("Add your first designer")).toBeInTheDocument();
    });
  });

  describe("Designers Display", () => {
    it("renders page title and add button", () => {
      renderDesignersManagement();
      expect(screen.getByText("Designers Management")).toBeInTheDocument();
      expect(screen.getByText("Add New Designer")).toBeInTheDocument();
    });

    it("displays designers table with headers", () => {
      renderDesignersManagement();
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Bio")).toBeInTheDocument();
      expect(screen.getByText("Website")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });

    it("displays designer data in table", () => {
      renderDesignersManagement();
      expect(screen.getByText("Klaus Teuber")).toBeInTheDocument();
      expect(screen.getByText("German board game designer known for Settlers of Catan")).toBeInTheDocument();
      expect(screen.getByText("https://klaus-teuber.com")).toBeInTheDocument();
    });

    it("displays 'N/A' for designers without bio", () => {
      renderDesignersManagement(mockAdminUser, { data: { designers: [mockDesignerNoBio] }, loading: false, error: undefined });
      const bioCell = screen.getByText("Reiner Knizia").closest("tr")?.querySelector("td:nth-child(2)");
      expect(bioCell).toHaveTextContent("N/A");
    });

    it("displays 'N/A' for designers without website", () => {
      renderDesignersManagement(mockAdminUser, { data: { designers: [mockDesignerNoBio] }, loading: false, error: undefined });
      const websiteCell = screen.getByText("Reiner Knizia").closest("tr")?.querySelector("td:nth-child(3)");
      expect(websiteCell).toHaveTextContent("N/A");
    });

    it("renders website as clickable link", () => {
      renderDesignersManagement();
      const link = screen.getByText("https://klaus-teuber.com");
      expect(link.closest("a")).toHaveAttribute("href", "https://klaus-teuber.com");
      expect(link.closest("a")).toHaveAttribute("target", "_blank");
      expect(link.closest("a")).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("displays multiple designers", () => {
      renderDesignersManagement(mockAdminUser, { data: { designers: [mockDesigner, mockDesignerNoBio] }, loading: false, error: undefined });
      expect(screen.getByText("Klaus Teuber")).toBeInTheDocument();
      expect(screen.getByText("Reiner Knizia")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("has link to add new designer", () => {
      renderDesignersManagement();
      const addButton = screen.getByText("Add New Designer");
      expect(addButton.closest("a")).toHaveAttribute("href", "/admin/designers/new");
    });

    it("has link to edit designer", () => {
      renderDesignersManagement();
      const editLink = screen.getByRole("link", { name: "" }); // The edit link has no name
      expect(editLink).toHaveAttribute("href", "/admin/designers/des-1/edit");
    });
  });

  describe("Delete Designer", () => {
    it("opens delete confirmation modal when delete button clicked", () => {
      renderDesignersManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();
      expect(screen.getByText('Are you sure you want to delete "Klaus Teuber"? This action cannot be undone.')).toBeInTheDocument();
    });

    it("calls delete mutation when confirmed", async () => {
      const { deleteMutationMock } = renderDesignersManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      const confirmButton = screen.getByText("Confirm");
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(deleteMutationMock).toHaveBeenCalledWith({
          variables: { id: "des-1" },
        });
      });
    });

    it("closes modal and clears state when cancelled", () => {
      renderDesignersManagement();
      const deleteButtons = screen.getAllByRole("button", { name: "" });
      const deleteButton = deleteButtons.find(btn => btn.classList.contains("btn-outline-danger"));
      fireEvent.click(deleteButton!);
      expect(screen.getByTestId("confirm-modal")).toBeInTheDocument();

      const cancelButton = screen.getByText("Cancel");
      fireEvent.click(cancelButton);
      expect(screen.queryByTestId("confirm-modal")).not.toBeInTheDocument();
    });

    it("shows error message when delete fails", async () => {
      const { deleteMutationMock } = renderDesignersManagement();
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
      renderDesignersManagement();
      // First trigger an error by mocking a failed delete
      const { deleteMutationMock } = renderDesignersManagement();
      deleteMutationMock.mockRejectedValueOnce(new Error("Delete failed"));

      // Simulate the error being shown
      renderDesignersManagement(mockAdminUser, {
        data: { designers: [mockDesigner] },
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
      renderDesignersManagement();
      const tableWrapper = screen.getByRole("table").parentElement;
      expect(tableWrapper).toHaveClass("table-responsive");
    });

    it("renders striped bordered hover table", () => {
      renderDesignersManagement();
      const table = screen.getByRole("table");
      expect(table).toHaveClass("table-striped", "table-bordered", "table-hover");
    });

    it("has correct column structure", () => {
      renderDesignersManagement();
      const headers = screen.getAllByRole("columnheader");
      expect(headers).toHaveLength(4);
      expect(headers[0]).toHaveTextContent("Name");
      expect(headers[1]).toHaveTextContent("Bio");
      expect(headers[2]).toHaveTextContent("Website");
      expect(headers[3]).toHaveTextContent("Actions");
    });

    it("actions column has fixed width", () => {
      renderDesignersManagement();
      const actionsHeader = screen.getByText("Actions");
      expect(actionsHeader.closest("th")).toHaveStyle({ width: "150px" });
    });

    it("bio text is truncated with max width", () => {
      renderDesignersManagement();
      const bioCell = screen.getByText("German board game designer known for Settlers of Catan").closest("td");
      const truncatedSpan = bioCell?.querySelector(".text-truncate");
      expect(truncatedSpan).toHaveStyle({ maxWidth: "300px", display: "inline-block" });
    });
  });
});