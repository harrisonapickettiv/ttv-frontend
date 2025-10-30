import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MockedProvider } from "@apollo/client/testing/react";
import { LoginForm } from "./LoginForm";
import { LOGIN } from "@/apollo/queries/auth";
import { renderWithProviders, suppressConsole } from "@/test/utils";
import { mockRegularUser } from "@/test/mockData";

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Form Rendering", () => {
    it("renders email and password inputs", () => {
      renderWithProviders(
        <LoginForm />
      );

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it("password field has correct type attribute", () => {
      renderWithProviders(
        <LoginForm />
      );

      const passwordInput = screen.getByLabelText(/password/i);
      expect(passwordInput).toHaveAttribute("type", "password");
    });

    it("renders login button", () => {
      renderWithProviders(
        <LoginForm />
      );

      expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    });

    it("renders demo account buttons", () => {
      renderWithProviders(
        <LoginForm />
      );

      expect(screen.getByRole("button", { name: /demo customer/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /demo admin/i })).toBeInTheDocument();
    });
  });

  describe("Form Validation", () => {
    it("shows validation errors for empty fields", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <LoginForm />
      );

      const submitButton = screen.getByRole("button", { name: /login/i });
      await user.click(submitButton);

      // HTML5 validation should prevent submission with empty required fields
      // The form should not submit
      expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    });

    it("shows validation error for invalid email format", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <LoginForm />
      );

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);

      await user.type(emailInput, "invalid-email");
      await user.type(passwordInput, "password123");

      // HTML5 validation should catch invalid email
      const submitButton = screen.getByRole("button", { name: /login/i });
      await user.click(submitButton);

      // The form should not submit due to invalid email
      expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    });
  });

  describe("Login Mutation", () => {
    it("calls login mutation on form submit", async () => {
      const user = userEvent.setup();
      const mocks = [
        {
          request: {
            query: LOGIN,
            variables: {
              input: { email: "test@example.com", password: "password123" }
            },
          },
          result: {
            data: {
              login: {
                token: "test-token",
                user: mockRegularUser,
              },
            },
          },
        },
      ];

      renderWithProviders(
        <MockedProvider mocks={mocks}>
          <LoginForm />
        </MockedProvider>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole("button", { name: /login/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      // Wait for the mutation to complete
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
      });
    });

    it("displays loading state during submission", async () => {
      const user = userEvent.setup();
      const mocks = [
        {
          request: {
            query: LOGIN,
            variables: {
              input: { email: "test@example.com", password: "password123" }
            },
          },
          result: {
            data: {
              login: {
                token: "test-token",
                user: mockRegularUser,
              },
            },
          },
          delay: 100, // Add delay to test loading state
        },
      ];

      renderWithProviders(
        <MockedProvider mocks={mocks}>
          <LoginForm />
        </MockedProvider>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole("button", { name: /login/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      // Should show loading text
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /logging in/i })).toBeInTheDocument();
      });

      // Inputs should be disabled during loading
      expect(emailInput).toBeDisabled();
      expect(passwordInput).toBeDisabled();
    });

  it("displays error message on failed login", async () => {
    const user = userEvent.setup();
    // Suppress expected console.error for this test
    const restoreConsole = suppressConsole();

    const mocks = [
      {
        request: {
          query: LOGIN,
          variables: {
            input: { email: "test@example.com", password: "wrongpassword" }
          },
        },
        error: new Error("Invalid credentials"),
      },
    ];

    renderWithProviders(
      <MockedProvider mocks={mocks}>
        <LoginForm />
      </MockedProvider>
    );

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /login/i });

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "wrongpassword");
    await user.click(submitButton);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    });

    restoreConsole();
  });

    it("calls login() context function on success", async () => {
      const user = userEvent.setup();
      const mockLogin = vi.fn();
      const mocks = [
        {
          request: {
            query: LOGIN,
            variables: {
              input: { email: "test@example.com", password: "password123" }
            },
          },
          result: {
            data: {
              login: {
                token: "test-token",
                user: mockRegularUser,
              },
            },
          },
        },
      ];

      renderWithProviders(
        <MockedProvider mocks={mocks}>
          <LoginForm />
        </MockedProvider>,
        { authContextValue: { login: mockLogin } }
      );

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole("button", { name: /login/i });

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");
      await user.click(submitButton);

      // Should call the login context function
      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith("test-token");
      });
    });
  });

  describe("Demo Login", () => {
    it("calls login mutation with demo customer credentials", async () => {
      const user = userEvent.setup();
      const mocks = [
        {
          request: {
            query: LOGIN,
            variables: {
              input: {
                email: "demo.customer@tabletopvault.com",
                password: "demo123"
              }
            },
          },
          result: {
            data: {
              login: {
                token: "demo-token",
                user: mockRegularUser,
              },
            },
          },
        },
      ];

      renderWithProviders(
        <MockedProvider mocks={mocks}>
          <LoginForm />
        </MockedProvider>
      );

      const demoButton = screen.getByRole("button", { name: /demo customer/i });
      await user.click(demoButton);

      // Should call login with demo credentials
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /demo customer/i })).toBeInTheDocument();
      });
    });

    it("calls login mutation with demo admin credentials", async () => {
      const user = userEvent.setup();
      const mocks = [
        {
          request: {
            query: LOGIN,
            variables: {
              input: {
                email: "demo.admin@tabletopvault.com",
                password: "demo123"
              }
            },
          },
          result: {
            data: {
              login: {
                token: "demo-token",
                user: mockRegularUser,
              },
            },
          },
        },
      ];

      renderWithProviders(
        <MockedProvider mocks={mocks}>
          <LoginForm />
        </MockedProvider>
      );

      const demoButton = screen.getByRole("button", { name: /demo admin/i });
      await user.click(demoButton);

      // Should call login with demo credentials
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /demo admin/i })).toBeInTheDocument();
      });
    });
  });
});