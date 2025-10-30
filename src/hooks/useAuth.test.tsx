import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { useAuth } from "./useAuth";
import { AuthContext } from "@/context/AuthContext";
import { mockRegularUser } from "@/test/mockData";
import type { AuthContextType } from "@/context/AuthContext";

describe("useAuth", () => {
  it("returns auth context values when inside AuthProvider", () => {
    const mockAuthValue: AuthContextType = {
      user: mockRegularUser,
      token: "mock-token",
      login: vi.fn(),
      logout: vi.fn(),
      setUser: vi.fn(),
      loading: false,
    };

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => (
        <AuthContext.Provider value={mockAuthValue}>
          {children}
        </AuthContext.Provider>
      ),
    });

    expect(result.current.user).toEqual(mockRegularUser);
    expect(result.current.token).toBe("mock-token");
    expect(result.current.loading).toBe(false);
    expect(typeof result.current.login).toBe("function");
    expect(typeof result.current.logout).toBe("function");
    expect(typeof result.current.setUser).toBe("function");
  });

  it("throws error when used outside AuthProvider", () => {
    // Suppress console.error for this test since we expect an error
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      renderHook(() => useAuth());
    }).toThrow("useAuth must be used within AuthProvider");

    consoleSpy.mockRestore();
  });

  it("provides correct user when authenticated", () => {
    const mockAuthValue: AuthContextType = {
      user: mockRegularUser,
      token: "test-token",
      login: vi.fn(),
      logout: vi.fn(),
      setUser: vi.fn(),
      loading: false,
    };

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => (
        <AuthContext.Provider value={mockAuthValue}>
          {children}
        </AuthContext.Provider>
      ),
    });

    expect(result.current.user).not.toBeNull();
    expect(result.current.user?.email).toBe("john@example.com");
    expect(result.current.user?.role).toBe("USER");
  });

  it("provides null user when not authenticated", () => {
    const mockAuthValue: AuthContextType = {
      user: null,
      token: null,
      login: vi.fn(),
      logout: vi.fn(),
      setUser: vi.fn(),
      loading: false,
    };

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => (
        <AuthContext.Provider value={mockAuthValue}>
          {children}
        </AuthContext.Provider>
      ),
    });

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
  });

  it("reflects loading state correctly", () => {
    const mockAuthValue: AuthContextType = {
      user: null,
      token: "test-token",
      login: vi.fn(),
      logout: vi.fn(),
      setUser: vi.fn(),
      loading: true,
    };

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => (
        <AuthContext.Provider value={mockAuthValue}>
          {children}
        </AuthContext.Provider>
      ),
    });

    expect(result.current.loading).toBe(true);
  });
});
