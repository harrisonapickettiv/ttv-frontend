import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { RegisterPage } from "./RegisterPage";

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
vi.mock("@/components/auth/RegisterForm", () => ({
  RegisterForm: () => <div data-testid="register-form">Register Form</div>,
}));

// Mock data
const mockUser = {
  id: "user-1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  role: "USER",
};

const renderRegisterPage = (user = null) => {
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
      <RegisterPage />
    </BrowserRouter>
  ) };
};

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Redirect when authenticated", () => {
    it("redirects to home when user is authenticated", () => {
      const { navigateMock } = renderRegisterPage(mockUser);
      expect(navigateMock).toHaveBeenCalledWith("/");
    });

    it("does not redirect when user is not authenticated", () => {
      const { navigateMock } = renderRegisterPage(null);
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  describe("Form display", () => {
    it("renders page title", () => {
      renderRegisterPage();
      expect(screen.getByText("Create Account")).toBeInTheDocument();
    });

    it("renders register form", () => {
      renderRegisterPage();
      expect(screen.getByTestId("register-form")).toBeInTheDocument();
    });
  });

  describe("Login link", () => {
    it("renders login link", () => {
      renderRegisterPage();
      const loginLink = screen.getByText("Login here");
      expect(loginLink).toBeInTheDocument();
      expect(loginLink.closest("a")).toHaveAttribute("href", "/login");
    });

    it("renders login prompt text", () => {
      renderRegisterPage();
      expect(screen.getByText("Already have an account?")).toBeInTheDocument();
    });
  });
});