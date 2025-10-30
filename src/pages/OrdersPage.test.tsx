import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { OrdersPage } from "./OrdersPage";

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

vi.mock("@/components/orders/OrderCard", () => ({
  OrderCard: ({ order }: any) => (
    <div data-testid={`order-${order.id}`}>
      <div>Order {order.orderNumber}</div>
      <div>Status: {order.status}</div>
      <div>Total: ${order.totalAmount}</div>
    </div>
  ),
}));

// Mock data
const mockUser = {
  id: "user-1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  role: "USER",
};

const mockOrder = {
  id: "order-1",
  orderNumber: "ORD-001",
  status: "PENDING",
  totalAmount: 44.99,
  shippingName: "John Doe",
  shippingAddress: "123 Main St",
  shippingCity: "New York",
  shippingState: "NY",
  shippingZip: "10001",
  shippingCountry: "USA",
  items: [
    {
      id: "item-1",
      quantity: 1,
      priceAtTime: 44.99,
      game: {
        id: "game-1",
        name: "Catan",
        imageUrl: "https://example.com/catan.jpg",
        publisher: { id: "pub-1", name: "Catan Studio" },
      },
    },
  ],
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const renderOrdersPage = (user = mockUser, queryResult = { data: { myOrders: [mockOrder] }, loading: false, error: undefined }) => {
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

  mockUseQuery.mockReturnValue(queryResult);

  return render(
    <BrowserRouter>
      <OrdersPage />
    </BrowserRouter>
  );
};

describe("OrdersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Authentication", () => {
    it("shows login prompt when not authenticated", () => {
      renderOrdersPage(null);
      expect(screen.getByText(/Please/)).toBeInTheDocument();
      expect(screen.getByText("log in")).toBeInTheDocument();
      expect(screen.getByText(/to view your orders/)).toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderOrdersPage(mockUser, { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderOrdersPage(mockUser, { data: undefined, loading: false, error: new Error("Failed to load orders") });
      expect(screen.getByText("Error loading orders: Failed to load orders")).toBeInTheDocument();
    });
  });

  describe("Empty Orders", () => {
    it("shows empty orders message when no orders", () => {
      renderOrdersPage(mockUser, { data: { myOrders: [] }, loading: false, error: undefined });
      expect(screen.getByText("My Orders")).toBeInTheDocument();
      expect(screen.getByText(/You haven't placed any orders yet/)).toBeInTheDocument();
      expect(screen.getByText("Browse games")).toBeInTheDocument();
    });
  });

  describe("Orders Display", () => {
    it("renders page title", () => {
      renderOrdersPage();
      expect(screen.getByText("My Orders")).toBeInTheDocument();
    });

    it("displays order count", () => {
      renderOrdersPage();
      expect(screen.getByText("You have 1 order")).toBeInTheDocument();
    });

    it("displays multiple orders count", () => {
      const multipleOrders = [mockOrder, { ...mockOrder, id: "order-2", orderNumber: "ORD-002" }];
      renderOrdersPage(mockUser, { data: { myOrders: multipleOrders }, loading: false, error: undefined });
      expect(screen.getByText("You have 2 orders")).toBeInTheDocument();
    });

    it("displays order cards", () => {
      renderOrdersPage();
      expect(screen.getByTestId("order-order-1")).toBeInTheDocument();
      expect(screen.getByText("Order ORD-001")).toBeInTheDocument();
      expect(screen.getByText("Status: PENDING")).toBeInTheDocument();
      expect(screen.getByText("Total: $44.99")).toBeInTheDocument();
    });

    it("displays multiple orders", () => {
      const multipleOrders = [mockOrder, { ...mockOrder, id: "order-2", orderNumber: "ORD-002" }];
      renderOrdersPage(mockUser, { data: { myOrders: multipleOrders }, loading: false, error: undefined });
      expect(screen.getByTestId("order-order-1")).toBeInTheDocument();
      expect(screen.getByTestId("order-order-2")).toBeInTheDocument();
    });
  });
});