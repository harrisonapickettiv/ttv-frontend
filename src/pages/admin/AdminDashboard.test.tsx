import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { AdminDashboard } from "./AdminDashboard";

// Mock hooks
vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: vi.fn(),
}));

import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@apollo/client/react";

// Mock components
vi.mock("@/components/common/Loading", () => ({
  Loading: () => <div data-testid="loading">Loading...</div>,
}));

// Mock data
const mockAdminUser = {
  id: "user-1",
  firstName: "Admin",
  lastName: "User",
  email: "admin@example.com",
  role: "ADMIN",
};

const renderAdminDashboard = (user = mockAdminUser, loading = false) => {
  const mockUseAuth = vi.mocked(useAuth);
  const mockUseQuery = vi.mocked(useQuery);

  mockUseAuth.mockReturnValue({
    user,
    token: "mock-token",
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    loading: false,
  });

  // Mock all queries
  const mockQueryResult = loading
    ? { data: undefined, loading: true, error: undefined }
    : { data: { games: [{ id: "1" }, { id: "2" }], publishers: [{ id: "1" }], categories: [{ id: "1" }, { id: "2" }, { id: "3" }], mechanics: [{ id: "1" }], designers: [{ id: "1" }], users: [{ id: "1" }, { id: "2" }, { id: "3" }, { id: "4" }] }, loading: false, error: undefined };

  mockUseQuery.mockReturnValue(mockQueryResult);

  return render(
    <BrowserRouter>
      <AdminDashboard />
    </BrowserRouter>
  );
};

describe("AdminDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Loading State", () => {
    it("shows loading component when data is loading", () => {
      renderAdminDashboard(mockAdminUser, true);
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Dashboard Display", () => {
    it("renders page title and description", () => {
      renderAdminDashboard();
      expect(screen.getByText("Admin Dashboard")).toBeInTheDocument();
      expect(screen.getByText("Manage your board game store")).toBeInTheDocument();
    });

    it("displays statistics cards", () => {
      renderAdminDashboard();
      expect(screen.getByText("Games")).toBeInTheDocument();
      expect(screen.getByText("Publishers")).toBeInTheDocument();
      expect(screen.getByText("Categories")).toBeInTheDocument();
      expect(screen.getByText("Mechanics")).toBeInTheDocument();
      expect(screen.getByText("Designers")).toBeInTheDocument();
      expect(screen.getByText("Users")).toBeInTheDocument();
      // Check that counts are displayed (at least one number should be present)
      expect(screen.getByText("2")).toBeInTheDocument(); // Games count
      expect(screen.getByText("3")).toBeInTheDocument(); // Categories count
      expect(screen.getByText("4")).toBeInTheDocument(); // Users count
    });

    it("displays manage buttons for each section", () => {
      renderAdminDashboard();
      expect(screen.getByText("Manage Games")).toBeInTheDocument();
      expect(screen.getByText("Manage Publishers")).toBeInTheDocument();
      expect(screen.getByText("Manage Categories")).toBeInTheDocument();
      expect(screen.getByText("Manage Mechanics")).toBeInTheDocument();
      expect(screen.getByText("Manage Designers")).toBeInTheDocument();
      expect(screen.getByText("Manage Users")).toBeInTheDocument();
    });

    it("displays quick actions", () => {
      renderAdminDashboard();
      expect(screen.getByText("Quick Actions")).toBeInTheDocument();
      expect(screen.getByText("Add New Game")).toBeInTheDocument();
      expect(screen.getByText("Add New Publisher")).toBeInTheDocument();
      expect(screen.getByText("Add New Category")).toBeInTheDocument();
      expect(screen.getByText("Add New Designer")).toBeInTheDocument();
    });

    it("displays recent activity section", () => {
      renderAdminDashboard();
      expect(screen.getByText("Recent Activity")).toBeInTheDocument();
      expect(screen.getByText("Order management and analytics coming soon...")).toBeInTheDocument();
    });
  });

  describe("Navigation Links", () => {
    it("has correct links for manage buttons", () => {
      renderAdminDashboard();
      expect(screen.getByText("Manage Games").closest("a")).toHaveAttribute("href", "/admin/games");
      expect(screen.getByText("Manage Publishers").closest("a")).toHaveAttribute("href", "/admin/publishers");
      expect(screen.getByText("Manage Categories").closest("a")).toHaveAttribute("href", "/admin/categories");
      expect(screen.getByText("Manage Mechanics").closest("a")).toHaveAttribute("href", "/admin/mechanics");
      expect(screen.getByText("Manage Designers").closest("a")).toHaveAttribute("href", "/admin/designers");
      expect(screen.getByText("Manage Users").closest("a")).toHaveAttribute("href", "/admin/users");
    });

    it("has correct links for quick actions", () => {
      renderAdminDashboard();
      expect(screen.getByText("Add New Game").closest("a")).toHaveAttribute("href", "/admin/games/new");
      expect(screen.getByText("Add New Publisher").closest("a")).toHaveAttribute("href", "/admin/publishers/new");
      expect(screen.getByText("Add New Category").closest("a")).toHaveAttribute("href", "/admin/categories/new");
      expect(screen.getByText("Add New Designer").closest("a")).toHaveAttribute("href", "/admin/designers/new");
    });
  });
});