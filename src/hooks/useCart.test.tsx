import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { useCart } from "./useCart";
import { CartContext } from "@/context/CartContext";
import { mockCart, mockEmptyCart } from "@/test/mockData";
import type { CartContextType } from "@/context/CartContext";

describe("useCart", () => {
  it("returns cart context values when inside CartProvider", () => {
    const mockCartValue: CartContextType = {
      cart: mockCart,
      loading: false,
      itemCount: 3,
      totalPrice: 144.97,
      addToCart: vi.fn(),
      updateCartItem: vi.fn(),
      removeFromCart: vi.fn(),
      clearCart: vi.fn(),
      refetchCart: vi.fn(),
    };

    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => (
        <CartContext.Provider value={mockCartValue}>
          {children}
        </CartContext.Provider>
      ),
    });

    expect(result.current.cart).toEqual(mockCart);
    expect(result.current.itemCount).toBe(3);
    expect(result.current.totalPrice).toBe(144.97);
    expect(result.current.loading).toBe(false);
    expect(typeof result.current.addToCart).toBe("function");
    expect(typeof result.current.updateCartItem).toBe("function");
    expect(typeof result.current.removeFromCart).toBe("function");
    expect(typeof result.current.clearCart).toBe("function");
    expect(typeof result.current.refetchCart).toBe("function");
  });

  it("throws error when used outside CartProvider", () => {
    // Suppress console.error for this test since we expect an error
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      renderHook(() => useCart());
    }).toThrow("useCart must be used within CartProvider");

    consoleSpy.mockRestore();
  });

  it("provides empty cart when cart is null", () => {
    const mockCartValue: CartContextType = {
      cart: null,
      loading: false,
      itemCount: 0,
      totalPrice: 0,
      addToCart: vi.fn(),
      updateCartItem: vi.fn(),
      removeFromCart: vi.fn(),
      clearCart: vi.fn(),
      refetchCart: vi.fn(),
    };

    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => (
        <CartContext.Provider value={mockCartValue}>
          {children}
        </CartContext.Provider>
      ),
    });

    expect(result.current.cart).toBeNull();
    expect(result.current.itemCount).toBe(0);
    expect(result.current.totalPrice).toBe(0);
  });

  it("provides empty cart when cart has no items", () => {
    const mockCartValue: CartContextType = {
      cart: mockEmptyCart,
      loading: false,
      itemCount: 0,
      totalPrice: 0,
      addToCart: vi.fn(),
      updateCartItem: vi.fn(),
      removeFromCart: vi.fn(),
      clearCart: vi.fn(),
      refetchCart: vi.fn(),
    };

    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => (
        <CartContext.Provider value={mockCartValue}>
          {children}
        </CartContext.Provider>
      ),
    });

    expect(result.current.cart?.items).toHaveLength(0);
    expect(result.current.itemCount).toBe(0);
  });

  it("reflects loading state correctly", () => {
    const mockCartValue: CartContextType = {
      cart: null,
      loading: true,
      itemCount: 0,
      totalPrice: 0,
      addToCart: vi.fn(),
      updateCartItem: vi.fn(),
      removeFromCart: vi.fn(),
      clearCart: vi.fn(),
      refetchCart: vi.fn(),
    };

    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => (
        <CartContext.Provider value={mockCartValue}>
          {children}
        </CartContext.Provider>
      ),
    });

    expect(result.current.loading).toBe(true);
  });

  it("provides correct item count for multiple items", () => {
    const mockCartValue: CartContextType = {
      cart: mockCart,
      loading: false,
      itemCount: 3, // 2 + 1 from mockCart items
      totalPrice: 144.97,
      addToCart: vi.fn(),
      updateCartItem: vi.fn(),
      removeFromCart: vi.fn(),
      clearCart: vi.fn(),
      refetchCart: vi.fn(),
    };

    const { result } = renderHook(() => useCart(), {
      wrapper: ({ children }) => (
        <CartContext.Provider value={mockCartValue}>
          {children}
        </CartContext.Provider>
      ),
    });

    expect(result.current.itemCount).toBe(3);
  });
});
