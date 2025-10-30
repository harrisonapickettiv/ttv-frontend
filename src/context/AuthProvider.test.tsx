import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MockedProvider } from "@apollo/client/testing/react";
import { AuthProvider } from "./AuthProvider";
import { useAuth } from "@/hooks/useAuth";
import { GET_ME } from "@/apollo/queries/auth";
import { mockRegularUser, mockAdminUser } from "@/test/mockData";

// Test component that uses the auth context
function TestComponent() {
  const { user, token, loading } = useAuth();
  return (
    <div>
      <div data-testid="user">{user ? user.email : "no user"}</div>
      <div data-testid="token">{token || "no token"}</div>
      <div data-testid="loading">{loading ? "loading" : "not loading"}</div>
    </div>
  );
}

// Test component that can trigger auth actions
function TestComponentWithActions() {
  const { user, login, logout, setUser } = useAuth();
  return (
    <div>
      <div data-testid="user">{user ? user.email : "no user"}</div>
      <button onClick={() => login("test-token")}>Login</button>
      <button onClick={logout}>Logout</button>
      <button onClick={() => setUser(mockAdminUser)}>Set Admin</button>
    </div>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("initializes with null user when no token in localStorage", () => {
    render(
      <MockedProvider mocks={[]}>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </MockedProvider>
    );

    expect(screen.getByTestId("user")).toHaveTextContent("no user");
    expect(screen.getByTestId("token")).toHaveTextContent("no token");
  });

  it("loads user from localStorage token on mount", async () => {
    // Set token in localStorage
    localStorage.setItem("token", "existing-token");

    const mocks = [
      {
        request: {
          query: GET_ME,
        },
        result: {
          data: {
            me: mockRegularUser,
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </MockedProvider>
    );

    // Initially should show loading
    expect(screen.getByTestId("loading")).toHaveTextContent("loading");

    // Wait for user to be loaded
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent(mockRegularUser.email);
    });

    expect(screen.getByTestId("token")).toHaveTextContent("existing-token");
    expect(screen.getByTestId("loading")).toHaveTextContent("not loading");
  });

  it("login() stores token and sets user", async () => {
    const user = userEvent.setup();
    const mocks = [
      {
        request: {
          query: GET_ME,
        },
        result: {
          data: {
            me: mockRegularUser,
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthProvider>
          <TestComponentWithActions />
        </AuthProvider>
      </MockedProvider>
    );

    // Initially no user
    expect(screen.getByTestId("user")).toHaveTextContent("no user");

    // Click login button
    const loginButton = screen.getByText("Login");
    await user.click(loginButton);

    // Token should be stored
    expect(localStorage.getItem("token")).toBe("test-token");

    // Wait for user to be fetched
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent(mockRegularUser.email);
    });
  });

  it("logout() clears token and user from localStorage", async () => {
    const user = userEvent.setup();
    // Set initial state
    localStorage.setItem("token", "test-token");

    const mocks = [
      {
        request: {
          query: GET_ME,
        },
        result: {
          data: {
            me: mockRegularUser,
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthProvider>
          <TestComponentWithActions />
        </AuthProvider>
      </MockedProvider>
    );

    // Wait for user to load
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent(mockRegularUser.email);
    });

    // Click logout button
    const logoutButton = screen.getByText("Logout");
    await user.click(logoutButton);

    // Should clear everything
    await waitFor(() => {
      expect(localStorage.getItem("token")).toBeNull();
      expect(screen.getByTestId("user")).toHaveTextContent("no user");
    });
  });

  it("setUser() updates current user state", async () => {
    const user = userEvent.setup();
    render(
      <MockedProvider mocks={[]}>
        <AuthProvider>
          <TestComponentWithActions />
        </AuthProvider>
      </MockedProvider>
    );

    // Initially no user
    expect(screen.getByTestId("user")).toHaveTextContent("no user");

    // Click set admin button
    const setAdminButton = screen.getByText("Set Admin");
    await user.click(setAdminButton);

    // User should be updated
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent(mockAdminUser.email);
    });
  });

  it("shows loading state while fetching user", async () => {
    localStorage.setItem("token", "test-token");

    const mocks = [
      {
        request: {
          query: GET_ME,
        },
        result: {
          data: {
            me: mockRegularUser,
          },
        },
        delay: 100, // Add delay to test loading state
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </MockedProvider>
    );

    // Should show loading initially
    expect(screen.getByTestId("loading")).toHaveTextContent("loading");

    // Wait for loading to finish
    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("not loading");
    });
  });

  it("handles failed user fetch gracefully", async () => {
    // Suppress console errors for this test
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    localStorage.setItem("token", "invalid-token");

    const mocks = [
      {
        request: {
          query: GET_ME,
        },
        error: new Error("Unauthorized"),
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </MockedProvider>
    );

    // Should eventually stop loading even on error
    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("not loading");
    });

    // User should still be null
    expect(screen.getByTestId("user")).toHaveTextContent("no user");

    consoleErrorSpy.mockRestore();
  });

  it("provides all context values correctly", async () => {
    render(
      <MockedProvider mocks={[]}>
        <AuthProvider>
          <TestComponentWithActions />
        </AuthProvider>
      </MockedProvider>
    );

    // All buttons should be rendered (functions exist)
    expect(screen.getByText("Login")).toBeInTheDocument();
    expect(screen.getByText("Logout")).toBeInTheDocument();
    expect(screen.getByText("Set Admin")).toBeInTheDocument();
  });
});
