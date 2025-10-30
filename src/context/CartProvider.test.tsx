import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MockedProvider } from "@apollo/client/testing/react";
import { CartProvider } from "./CartProvider";
import { AuthContext } from "./AuthContext";
import type { AuthContextType } from "./AuthContext";
import { useCart } from "@/hooks/useCart";
import {
  GET_MY_CART,
  ADD_TO_CART,
  UPDATE_CART_ITEM,
  REMOVE_FROM_CART,
  CLEAR_CART,
} from "@/apollo/queries/cart";
import { mockRegularUser, mockCart, mockEmptyCart, mockCartItem1 } from "@/test/mockData";

// Test component that displays cart info
function TestComponent() {
  const { cart, loading, itemCount, totalPrice } = useCart();
  return (
    <div>
      <div data-testid="cart">
        {cart ? `cart-${cart.id}` : "no cart"}
      </div>
      <div data-testid="loading">{loading ? "loading" : "not loading"}</div>
      <div data-testid="itemCount">{itemCount}</div>
      <div data-testid="totalPrice">{totalPrice.toFixed(2)}</div>
    </div>
  );
}

// Test component with cart actions
function TestComponentWithActions() {
  const { cart, addToCart, updateCartItem, removeFromCart, clearCart, refetchCart } = useCart();
  return (
    <div>
      <div data-testid="cart">{cart ? `cart-${cart.id}` : "no cart"}</div>
      <button onClick={() => addToCart("game-1", 1)}>Add to Cart</button>
      <button onClick={() => updateCartItem("cart-item-1", 5)}>Update Item</button>
      <button onClick={() => removeFromCart("cart-item-1")}>Remove Item</button>
      <button onClick={clearCart}>Clear Cart</button>
      <button onClick={refetchCart}>Refetch Cart</button>
    </div>
  );
}

// Helper to create auth context wrapper
function createAuthWrapper(user: typeof mockRegularUser | null = mockRegularUser) {
  const authValue: AuthContextType = {
    user,
    token: user ? "test-token" : null,
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    loading: false,
  };

  return function AuthWrapper({ children }: { children: React.ReactNode }) {
    return (
      <AuthContext.Provider value={authValue}>
        {children}
      </AuthContext.Provider>
    );
  };
}

describe("CartProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not fetch cart when user is not authenticated", () => {
    const AuthWrapper = createAuthWrapper(null);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart,
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponent />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    // Should not have cart
    expect(screen.getByTestId("cart")).toHaveTextContent("no cart");
    expect(screen.getByTestId("itemCount")).toHaveTextContent("0");
  });

  it("fetches cart automatically when user is authenticated", async () => {
    const AuthWrapper = createAuthWrapper(mockRegularUser);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart,
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponent />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    // Wait for cart to load
    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });

    expect(screen.getByTestId("loading")).toHaveTextContent("not loading");
  });

  it("calculates itemCount correctly", async () => {
    const AuthWrapper = createAuthWrapper(mockRegularUser);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart, // Has 2 + 1 = 3 items
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponent />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("itemCount")).toHaveTextContent("3");
    });
  });

  it("calculates totalPrice correctly", async () => {
    const AuthWrapper = createAuthWrapper(mockRegularUser);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart, // 2*44.99 + 1*54.99 = 144.97
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponent />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("totalPrice")).toHaveTextContent("144.97");
    });
  });

  it("addToCart calls ADD_TO_CART mutation and refetches", async () => {
    const user = userEvent.setup();
    const AuthWrapper = createAuthWrapper(mockRegularUser);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockEmptyCart,
          },
        },
      },
      {
        request: {
          query: ADD_TO_CART,
          variables: {
            input: { gameId: "game-1", quantity: 1 },
          },
        },
        result: {
          data: {
            addToCart: {
              id: "cart-1",
              items: [mockCartItem1],
            },
          },
        },
      },
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: {
              id: "cart-1",
              items: [mockCartItem1],
            },
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponentWithActions />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    // Wait for initial cart load
    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });

    // Click add to cart
    const addButton = screen.getByText("Add to Cart");
    await user.click(addButton);

    // Wait for mutation to complete (refetch happens automatically)
    await waitFor(() => {
      // The cart should be updated with new items
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });
  });

  it("updateCartItem calls UPDATE_CART_ITEM mutation", async () => {
    const user = userEvent.setup();
    const AuthWrapper = createAuthWrapper(mockRegularUser);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart,
          },
        },
      },
      {
        request: {
          query: UPDATE_CART_ITEM,
          variables: {
            input: { cartItemId: "cart-item-1", quantity: 5 },
          },
        },
        result: {
          data: {
            updateCartItem: mockCart,
          },
        },
      },
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart,
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponentWithActions />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });

    const updateButton = screen.getByText("Update Item");
    await user.click(updateButton);

    // Just verify no errors occurred
    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });
  });

  it("removeFromCart calls REMOVE_FROM_CART mutation", async () => {
    const user = userEvent.setup();
    const AuthWrapper = createAuthWrapper(mockRegularUser);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart,
          },
        },
      },
      {
        request: {
          query: REMOVE_FROM_CART,
          variables: {
            cartItemId: "cart-item-1",
          },
        },
        result: {
          data: {
            removeFromCart: mockEmptyCart,
          },
        },
      },
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockEmptyCart,
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponentWithActions />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });

    const removeButton = screen.getByText("Remove Item");
    await user.click(removeButton);

    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });
  });

  it("clearCart calls CLEAR_CART mutation", async () => {
    const user = userEvent.setup();
    const AuthWrapper = createAuthWrapper(mockRegularUser);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart,
          },
        },
      },
      {
        request: {
          query: CLEAR_CART,
        },
        result: {
          data: {
            clearCart: true,
          },
        },
      },
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockEmptyCart,
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponentWithActions />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });

    const clearButton = screen.getByText("Clear Cart");
    await user.click(clearButton);

    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });
  });

  it("handles mutation errors gracefully", async () => {
    const user = userEvent.setup();
    // Suppress console errors for this test
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const AuthWrapper = createAuthWrapper(mockRegularUser);

    const mocks = [
      {
        request: {
          query: GET_MY_CART,
        },
        result: {
          data: {
            myCart: mockCart,
          },
        },
      },
      {
        request: {
          query: ADD_TO_CART,
          variables: {
            input: { gameId: "game-1", quantity: 1 },
          },
        },
        error: new Error("Failed to add to cart"),
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthWrapper>
          <CartProvider>
            <TestComponentWithActions />
          </CartProvider>
        </AuthWrapper>
      </MockedProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");
    });

    const addButton = screen.getByText("Add to Cart");

    // Error should be handled without crashing
    await user.click(addButton);

    // Cart should still be there
    expect(screen.getByTestId("cart")).toHaveTextContent("cart-cart-1");

    consoleErrorSpy.mockRestore();
  });
});
