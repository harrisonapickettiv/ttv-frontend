import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import type { RenderOptions } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import type { MockedResponse } from "@apollo/client/testing";
import { BrowserRouter } from "react-router-dom";
import { AuthContext } from "@/context/AuthContext";
import type { AuthContextType, User } from "@/context/AuthContext";
import { CartContext } from "@/context/CartContext";
import type { CartContextType, Cart } from "@/context/CartContext";
import { mockRegularUser, mockEmptyCart } from "./mockData";
import { vi, expect } from "vitest";

// Default mock auth context value
const defaultAuthContext: AuthContextType = {
  user: null,
  token: null,
  login: vi.fn(),
  logout: vi.fn(),
  setUser: vi.fn(),
  loading: false,
};

// Default mock cart context value
const defaultCartContext: CartContextType = {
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

interface CustomRenderOptions extends Omit<RenderOptions, "wrapper"> {
  // Auth options
  user?: User | null;
  token?: string | null;
  authLoading?: boolean;

  // Cart options
  cart?: Cart | null;
  cartLoading?: boolean;

  // Apollo options
  apolloMocks?: MockedResponse[];

  // Router options
  initialRoute?: string;

  // Whether to wrap with router
  withRouter?: boolean;

  // Whether to wrap with auth provider
  withAuth?: boolean;

  // Whether to wrap with cart provider
  withCart?: boolean;

  // Custom context overrides
  authContextValue?: Partial<AuthContextType>;
  cartContextValue?: Partial<CartContextType>;
}

/**
 * Custom render function that wraps components with common providers
 */
export function renderWithProviders(
  ui: ReactElement,
  {
    user = null,
    token = null,
    authLoading = false,
    cart = null,
    cartLoading = false,
    apolloMocks = [],
    initialRoute = "/",
    withRouter = true,
    withAuth = true,
    withCart = true,
    authContextValue = {},
    cartContextValue = {},
    ...renderOptions
  }: CustomRenderOptions = {}
) {
  // Build auth context value
  const authValue: AuthContextType = {
    ...defaultAuthContext,
    user,
    token,
    loading: authLoading,
    ...authContextValue,
  };

  // Build cart context value
  const cartValue: CartContextType = {
    ...defaultCartContext,
    cart,
    loading: cartLoading,
    itemCount: cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0,
    totalPrice:
      cart?.items.reduce(
        (sum, item) => sum + item.game.price * item.quantity,
        0
      ) || 0,
    ...cartContextValue,
  };

  // Set initial route if using router
  if (withRouter && initialRoute !== "/") {
    window.history.pushState({}, "Test page", initialRoute);
  }

  // Build wrapper component
  function Wrapper({ children }: { children: ReactNode }) {
    let content = children;

    // Wrap with cart context if needed
    if (withCart) {
      content = (
        <CartContext.Provider value={cartValue}>{content}</CartContext.Provider>
      );
    }

    // Wrap with auth context if needed
    if (withAuth) {
      content = (
        <AuthContext.Provider value={authValue}>{content}</AuthContext.Provider>
      );
    }

    // Wrap with Apollo MockedProvider
    content = (
      <MockedProvider mocks={apolloMocks}>
        {content}
      </MockedProvider>
    );

    // Wrap with router if needed
    if (withRouter) {
      content = <BrowserRouter>{content}</BrowserRouter>;
    }

    return <>{content}</>;
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    authValue,
    cartValue,
  };
}

/**
 * Render with authenticated user
 */
export function renderWithAuth(
  ui: ReactElement,
  options: CustomRenderOptions = {}
) {
  return renderWithProviders(ui, {
    user: mockRegularUser,
    token: "mock-token",
    ...options,
  });
}

/**
 * Render with admin user
 */
export function renderWithAdmin(
  ui: ReactElement,
  options: CustomRenderOptions = {}
) {
  return renderWithProviders(ui, {
    user: { ...mockRegularUser, role: "ADMIN" },
    token: "mock-admin-token",
    ...options,
  });
}

/**
 * Render with cart items
 */
export function renderWithCart(
  ui: ReactElement,
  cart: Cart = mockEmptyCart,
  options: CustomRenderOptions = {}
) {
  return renderWithProviders(ui, {
    user: mockRegularUser,
    token: "mock-token",
    cart,
    ...options,
  });
}

/**
 * Wait for loading states to finish
 */
export async function waitForLoadingToFinish() {
  const { waitFor } = await import("@testing-library/react");
  await waitFor(
    () => {
      const spinners = document.querySelectorAll('[role="status"]');
      expect(spinners).toHaveLength(0);
    },
    { timeout: 3000 }
  );
}

/**
 * Create a mock localStorage
 */
export function mockLocalStorage() {
  const store: Record<string, string> = {};

  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach((key) => delete store[key]);
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: vi.fn((index: number) => Object.keys(store)[index] || null),
  };
}

/**
 * Mock window.matchMedia for responsive tests
 */
export function mockMatchMedia(matches = false) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

/**
 * Helper to create Apollo mock responses
 */
export function createApolloMock(
  query: any,
  data: any,
  variables?: any
): MockedResponse {
  return {
    request: {
      query,
      variables,
    },
    result: {
      data,
    },
  };
}

/**
 * Helper to create Apollo error mock
 */
export function createApolloErrorMock(
  query: any,
  errorMessage: string,
  variables?: any
): MockedResponse {
  return {
    request: {
      query,
      variables,
    },
    error: new Error(errorMessage),
  };
}

/**
 * Utility to suppress console methods for tests that expect them
 * Returns a cleanup function to restore the original behavior
 */
export function suppressConsole(method: 'error' | 'warn' | 'log' = 'error') {
  const original = console[method];
  const spy = vi.spyOn(console, method).mockImplementation(() => {});
  return () => spy.mockRestore();
}
