import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { OrderDetailPage } from "./OrderDetailPage";

// Mock hooks
vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useParams: vi.fn(),
  };
});

import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@apollo/client/react";
import { useParams } from "react-router-dom";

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

const renderOrderDetailPage = (user = mockUser, orderId = "order-1", queryResult = { data: { order: mockOrder }, loading: false, error: undefined }) => {
  const mockUseAuth = vi.mocked(useAuth);
  const mockUseQuery = vi.mocked(useQuery);
  const mockUseParams = vi.mocked(useParams);

  mockUseAuth.mockReturnValue({
    user,
    token: "mock-token",
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    loading: false,
  });

  mockUseParams.mockReturnValue({ id: orderId });

  mockUseQuery.mockReturnValue(queryResult);

  return render(
    <BrowserRouter>
      <OrderDetailPage />
    </BrowserRouter>
  );
};

describe("OrderDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Authentication", () => {
    it("shows login prompt when not authenticated", () => {
      renderOrderDetailPage(null);
      expect(screen.getByText(/Please/)).toBeInTheDocument();
      expect(screen.getByText("log in")).toBeInTheDocument();
      expect(screen.getByText(/to view order details/)).toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderOrderDetailPage(mockUser, "order-1", { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderOrderDetailPage(mockUser, "order-1", { data: undefined, loading: false, error: new Error("Failed to load order") });
      expect(screen.getByText("Error loading order: Failed to load order")).toBeInTheDocument();
    });
  });

  describe("Order Not Found", () => {
    it("shows order not found message when order is null", () => {
      renderOrderDetailPage(mockUser, "order-1", { data: { order: null }, loading: false, error: undefined });
      expect(screen.getByText("Order not found")).toBeInTheDocument();
    });
  });

  describe("Order Display", () => {
    it("renders order number in title", () => {
      renderOrderDetailPage();
      expect(screen.getByText("Order #ORD-001")).toBeInTheDocument();
    });

    it("displays order status badge", () => {
      renderOrderDetailPage();
      expect(screen.getAllByText("Pending")).toHaveLength(2); // Header and summary badges
    });

    it("shows back to orders link", () => {
      renderOrderDetailPage();
      expect(screen.getByText("← Back to Orders")).toBeInTheDocument();
    });

    it("displays order summary information", () => {
      renderOrderDetailPage();
      expect(screen.getByText("Order Summary")).toBeInTheDocument();
      expect(screen.getByText("ORD-001")).toBeInTheDocument();
      expect(screen.getAllByText("Pending")).toHaveLength(2); // Header and summary badges
      expect(screen.getByText("1")).toBeInTheDocument(); // Item count
    });

    it("displays shipping address", () => {
      renderOrderDetailPage();
      expect(screen.getByText("Shipping Address")).toBeInTheDocument();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("123 Main St")).toBeInTheDocument();
      expect(screen.getByText("New York, NY 10001")).toBeInTheDocument();
      expect(screen.getByText("USA")).toBeInTheDocument();
    });

    it("displays order items", () => {
      renderOrderDetailPage();
      expect(screen.getByText("Order Items")).toBeInTheDocument();
      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.getByText("Catan Studio")).toBeInTheDocument();
      expect(screen.getByText("$44.99 × 1")).toBeInTheDocument();
    });

    it("displays item images when available", () => {
      renderOrderDetailPage();
      const image = screen.getByAltText("Catan");
      expect(image).toHaveAttribute("src", "https://example.com/catan.jpg");
    });

    it("shows placeholder when no image", () => {
      const orderWithoutImage = {
        ...mockOrder,
        items: [
          {
            ...mockOrder.items[0],
            game: {
              ...mockOrder.items[0].game,
              imageUrl: null,
            },
          },
        ],
      };
      renderOrderDetailPage(mockUser, "order-1", { data: { order: orderWithoutImage }, loading: false, error: undefined });
      expect(screen.getByText("No Image")).toBeInTheDocument();
    });

    it("formats different order statuses", () => {
      const processingOrder = { ...mockOrder, status: "PROCESSING" };
      renderOrderDetailPage(mockUser, "order-1", { data: { order: processingOrder }, loading: false, error: undefined });
      expect(screen.getAllByText("Processing")).toHaveLength(2); // Header and summary badges
    });

    it("calculates item count correctly", () => {
      const multiItemOrder = {
        ...mockOrder,
        items: [
          mockOrder.items[0],
          { ...mockOrder.items[0], id: "item-2", quantity: 2 },
        ],
      };
      renderOrderDetailPage(mockUser, "order-1", { data: { order: multiItemOrder }, loading: false, error: undefined });
      expect(screen.getByText("3")).toBeInTheDocument(); // Total item count
    });
  });
});