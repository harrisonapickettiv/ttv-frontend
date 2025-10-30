import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { CartPage } from "./CartPage";

// Mock hooks
vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/hooks/useCart", () => ({
  useCart: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useNavigate } from "react-router-dom";

// Mock components
vi.mock("@/components/common/Loading", () => ({
  Loading: () => <div data-testid="loading">Loading...</div>,
}));

vi.mock("@/components/cart/CartItem", () => ({
  CartItem: ({ item, onUpdateQuantity, onRemove }: any) => (
    <div data-testid={`cart-item-${item.id}`}>
      <div>{item.game.name}</div>
      <div>Quantity: {item.quantity}</div>
      <button data-testid={`update-${item.id}`} onClick={() => onUpdateQuantity(item.id, 2)}>
        Update Quantity
      </button>
      <button data-testid={`remove-${item.id}`} onClick={() => onRemove(item.id)}>
        Remove
      </button>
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

const mockCartItem = {
  id: "cart-item-1",
  game: {
    id: "game-1",
    name: "Catan",
    price: 44.99,
    imageUrl: "https://example.com/catan.jpg",
    publisher: { name: "Catan Studio" },
  },
  quantity: 1,
};

const mockCart = {
  id: "cart-1",
  items: [mockCartItem],
  userId: "user-1",
};

const renderCartPage = (user = mockUser, cartState = { cart: mockCart, loading: false, itemCount: 1, totalPrice: 44.99, updateCartItem: vi.fn(), removeFromCart: vi.fn() }, navigateFn = vi.fn()) => {
  const mockUseAuth = vi.mocked(useAuth);
  const mockUseCart = vi.mocked(useCart);
  const mockUseNavigate = vi.mocked(useNavigate);

  mockUseAuth.mockReturnValue({
    user,
    token: user ? "mock-token" : null,
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    loading: false,
  });

  mockUseCart.mockReturnValue(cartState);

  mockUseNavigate.mockReturnValue(navigateFn);

  return render(
    <BrowserRouter>
      <CartPage />
    </BrowserRouter>
  );
};

describe("CartPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Authentication", () => {
    it("shows login prompt when not authenticated", () => {
      renderCartPage(null);
      expect(screen.getByText(/Please/)).toBeInTheDocument();
      expect(screen.getByText("log in")).toBeInTheDocument();
      expect(screen.getByText(/to view your cart/)).toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderCartPage(mockUser, { cart: null, loading: true, itemCount: 0, totalPrice: 0, updateCartItem: vi.fn(), removeFromCart: vi.fn() });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Empty Cart", () => {
    it("shows empty cart message when cart has no items", () => {
      renderCartPage(mockUser, { cart: { ...mockCart, items: [] }, loading: false, itemCount: 0, totalPrice: 0, updateCartItem: vi.fn(), removeFromCart: vi.fn() });
      expect(screen.getByText(/Your cart is empty/)).toBeInTheDocument();
      expect(screen.getByText("Browse games")).toBeInTheDocument();
    });
  });

  describe("Cart Display", () => {
    it("renders cart title", () => {
      renderCartPage();
      expect(screen.getByText("Shopping Cart")).toBeInTheDocument();
    });

    it("displays cart items", () => {
      renderCartPage();
      expect(screen.getByTestId("cart-item-cart-item-1")).toBeInTheDocument();
      expect(screen.getByText("Catan")).toBeInTheDocument();
    });

    it("displays order summary", () => {
      renderCartPage();
      expect(screen.getByText("Order Summary")).toBeInTheDocument();
      expect(screen.getByText("Items (1):")).toBeInTheDocument();
      expect(screen.getAllByText("$44.99")).toHaveLength(2); // Items total and Total
    });

    it("shows proceed to checkout button", () => {
      renderCartPage();
      expect(screen.getByRole("button", { name: "Proceed to Checkout" })).toBeInTheDocument();
    });

    it("shows continue shopping button", () => {
      renderCartPage();
      expect(screen.getByRole("button", { name: "Continue Shopping" })).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("navigates to checkout when proceed to checkout is clicked", async () => {
      const user = userEvent.setup();
      const mockNavigate = vi.fn();

      renderCartPage(mockUser, undefined, mockNavigate);

      const checkoutButton = screen.getByRole("button", { name: "Proceed to Checkout" });
      await user.click(checkoutButton);

      expect(mockNavigate).toHaveBeenCalledWith("/checkout");
    });

    it("navigates to games when continue shopping is clicked", async () => {
      const user = userEvent.setup();
      const mockNavigate = vi.fn();

      renderCartPage(mockUser, undefined, mockNavigate);

      const continueButton = screen.getByRole("button", { name: "Continue Shopping" });
      await user.click(continueButton);

      expect(mockNavigate).toHaveBeenCalledWith("/games");
    });
  });

  describe("Cart Item Interactions", () => {
    it("calls updateCartItem when quantity is updated", async () => {
      const user = userEvent.setup();
      const mockUpdateCartItem = vi.fn();
      renderCartPage(mockUser, { cart: mockCart, loading: false, itemCount: 1, totalPrice: 44.99, updateCartItem: mockUpdateCartItem, removeFromCart: vi.fn() });

      const updateButton = screen.getByTestId("update-cart-item-1");
      await user.click(updateButton);

      expect(mockUpdateCartItem).toHaveBeenCalledWith("cart-item-1", 2);
    });

    it("calls removeFromCart when item is removed", async () => {
      const user = userEvent.setup();
      const mockRemoveFromCart = vi.fn();
      renderCartPage(mockUser, { cart: mockCart, loading: false, itemCount: 1, totalPrice: 44.99, updateCartItem: vi.fn(), removeFromCart: mockRemoveFromCart });

      const removeButton = screen.getByTestId("remove-cart-item-1");
      await user.click(removeButton);

      expect(mockRemoveFromCart).toHaveBeenCalledWith("cart-item-1");
    });
  });
});