import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { LoginPage } from "./LoginPage";

// Mock hooks
vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

// Mock components
vi.mock("@/components/auth/LoginForm", () => ({
  LoginForm: () => <div data-testid="login-form">Login Form</div>,
}));

// Mock data
const mockUser = {
  id: "user-1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  role: "USER",
};

const renderLoginPage = (user = null) => {
  const mockUseAuth = vi.mocked(useAuth);
  const mockUseNavigate = vi.mocked(useNavigate);

  mockUseAuth.mockReturnValue({
    user,
    token: user ? "mock-token" : null,
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    loading: false,
  });

  const navigateMock = vi.fn();
  mockUseNavigate.mockReturnValue(navigateMock);

  return { navigateMock, ...render(
    <BrowserRouter>
      <LoginPage />
    </BrowserRouter>
  ) };
};

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Redirect when authenticated", () => {
    it("redirects to home when user is authenticated", () => {
      const { navigateMock } = renderLoginPage(mockUser);
      expect(navigateMock).toHaveBeenCalledWith("/");
    });

    it("does not redirect when user is not authenticated", () => {
      const { navigateMock } = renderLoginPage(null);
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  describe("Form display", () => {
    it("renders page title", () => {
      renderLoginPage();
      expect(screen.getByText("Login to Tabletop Vault")).toBeInTheDocument();
    });

    it("renders login form", () => {
      renderLoginPage();
      expect(screen.getByTestId("login-form")).toBeInTheDocument();
    });
  });

  describe("Register link", () => {
    it("renders register link", () => {
      renderLoginPage();
      const registerLink = screen.getByText("Register here");
      expect(registerLink).toBeInTheDocument();
      expect(registerLink.closest("a")).toHaveAttribute("href", "/register");
    });

    it("renders register prompt text", () => {
      renderLoginPage();
      expect(screen.getByText("Don't have an account?")).toBeInTheDocument();
    });
  });
});