import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { UserDashboard } from "./UserDashboard";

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

// Mock data
const mockUser = {
  id: "user-1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  role: "USER",
};

const renderUserDashboard = (user = mockUser, ordersData = { myOrders: [{ id: "order-1" }, { id: "order-2" }] }, reviewsData = { myReviews: [{ id: "review-1" }] }, ordersLoading = false, reviewsLoading = false) => {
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

  mockUseQuery.mockReturnValueOnce({ data: ordersData, loading: ordersLoading, error: undefined });
  mockUseQuery.mockReturnValueOnce({ data: reviewsData, loading: reviewsLoading, error: undefined });

  const updateMutationMock = vi.fn();
  mockUseMutation.mockReturnValue([updateMutationMock, { loading: false }]);

  return { updateMutationMock, ...render(
    <BrowserRouter>
      <UserDashboard />
    </BrowserRouter>
  ) };
};

describe("UserDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Authentication", () => {
    it("shows login prompt when not authenticated", () => {
      renderUserDashboard(null);
      expect(screen.getByText(/Please/)).toBeInTheDocument();
      expect(screen.getByText("log in")).toBeInTheDocument();
      expect(screen.getByText(/to view your dashboard/)).toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("shows loading component when loading orders", () => {
      renderUserDashboard(mockUser, undefined, undefined, true, false);
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });

    it("shows loading component when loading reviews", () => {
      renderUserDashboard(mockUser, undefined, undefined, false, true);
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Dashboard Display", () => {
    it("renders page title and welcome message", () => {
      renderUserDashboard();
      expect(screen.getByText("My Dashboard")).toBeInTheDocument();
      expect(screen.getByText("Welcome back, John Doe!")).toBeInTheDocument();
    });

    it("displays orders stat", () => {
      renderUserDashboard();
      expect(screen.getByText("Orders")).toBeInTheDocument();
      expect(screen.getByText("2")).toBeInTheDocument();
      expect(screen.getByText("View your order history")).toBeInTheDocument();
    });

    it("displays reviews stat", () => {
      renderUserDashboard();
      expect(screen.getByText("Reviews")).toBeInTheDocument();
      expect(screen.getByText("1")).toBeInTheDocument();
      expect(screen.getByText("Manage your game reviews")).toBeInTheDocument();
    });

    it("displays user information", () => {
      renderUserDashboard();
      expect(screen.getByText("Account Information")).toBeInTheDocument();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("john@example.com")).toBeInTheDocument();
      expect(screen.getByText("user")).toBeInTheDocument();
    });

    it("displays quick actions", () => {
      renderUserDashboard();
      expect(screen.getByText("Quick Actions")).toBeInTheDocument();
      expect(screen.getByText("Browse Games")).toBeInTheDocument();
      expect(screen.getByText("View Order History")).toBeInTheDocument();
      expect(screen.getByText("Manage Reviews")).toBeInTheDocument();
    });
  });

  describe("Navigation Links", () => {
    it("has link to orders", () => {
      renderUserDashboard();
      const ordersLink = screen.getByText("View Orders");
      expect(ordersLink.closest("a")).toHaveAttribute("href", "/orders");
    });

    it("has link to reviews", () => {
      renderUserDashboard();
      const reviewsLink = screen.getByText("View Reviews");
      expect(reviewsLink.closest("a")).toHaveAttribute("href", "/my-reviews");
    });

    it("has quick action links", () => {
      renderUserDashboard();
      expect(screen.getByText("Browse Games").closest("a")).toHaveAttribute("href", "/games");
      expect(screen.getByText("View Order History").closest("a")).toHaveAttribute("href", "/orders");
      expect(screen.getByText("Manage Reviews").closest("a")).toHaveAttribute("href", "/my-reviews");
    });
  });
});