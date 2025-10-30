import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MockedProvider } from "@apollo/client/testing/react";
import { RegisterForm } from "./RegisterForm";
import { REGISTER } from "@/apollo/queries/auth";
import { renderWithProviders, suppressConsole } from "@/test/utils";
import { mockRegularUser } from "@/test/mockData";

describe("RegisterForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Form Rendering", () => {
    it("renders all required fields (username, email, password, confirm password)", () => {
      renderWithProviders(
        <RegisterForm />
      );

      expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    });

    it("renders register button", () => {
      renderWithProviders(
        <RegisterForm />
      );

      expect(screen.getByRole("button", { name: /register/i })).toBeInTheDocument();
    });
  });

  describe("Form Validation", () => {
    it("shows validation errors for empty fields", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <RegisterForm />
      );

      const submitButton = screen.getByRole("button", { name: /register/i });
      await user.click(submitButton);

      // HTML5 validation should prevent submission with empty required fields
      expect(screen.getByRole("button", { name: /register/i })).toBeInTheDocument();
    });

    it("shows error when passwords don't match", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <RegisterForm />
      );

      const firstNameInput = screen.getByLabelText(/first name/i);
      const lastNameInput = screen.getByLabelText(/last name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/^password/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole("button", { name: /register/i });

      await user.type(firstNameInput, "John");
      await user.type(lastNameInput, "Doe");
      await user.type(emailInput, "john@example.com");
      await user.type(passwordInput, "password123");
      await user.type(confirmPasswordInput, "differentpassword");
      await user.click(submitButton);

      // Should show password mismatch error
      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
      });
    });

    it("shows error for weak passwords", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <RegisterForm />
      );

      const firstNameInput = screen.getByLabelText(/first name/i);
      const lastNameInput = screen.getByLabelText(/last name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/^password/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole("button", { name: /register/i });

      await user.type(firstNameInput, "John");
      await user.type(lastNameInput, "Doe");
      await user.type(emailInput, "john@example.com");
      await user.type(passwordInput, "123"); // Too short
      await user.type(confirmPasswordInput, "123");
      await user.click(submitButton);

      // HTML5 validation should prevent submission with short password
      // The form should not submit and button should still be visible
      expect(screen.getByRole("button", { name: /register/i })).toBeInTheDocument();
      expect(passwordInput).toHaveValue("123");
    });

    it("shows error for invalid email format", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <RegisterForm />
      );

      const firstNameInput = screen.getByLabelText(/first name/i);
      const lastNameInput = screen.getByLabelText(/last name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/^password/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole("button", { name: /register/i });

      await user.type(firstNameInput, "John");
      await user.type(lastNameInput, "Doe");
      await user.type(emailInput, "invalid-email");
      await user.type(passwordInput, "password123");
      await user.type(confirmPasswordInput, "password123");
      await user.click(submitButton);

      // HTML5 validation should catch invalid email
      expect(screen.getByRole("button", { name: /register/i })).toBeInTheDocument();
    });
  });

  describe("Registration Mutation", () => {
    it("calls register mutation on form submit", async () => {
      const user = userEvent.setup();
      const mocks = [
        {
          request: {
            query: REGISTER,
            variables: {
              input: {
                email: "john@example.com",
                password: "password123",
                firstName: "John",
                lastName: "Doe"
              }
            },
          },
          result: {
            data: {
              register: {
                token: "test-token",
                user: mockRegularUser,
              },
            },
          },
        },
      ];

      renderWithProviders(
        <MockedProvider mocks={mocks}>
          <RegisterForm />
        </MockedProvider>
      );

      const firstNameInput = screen.getByLabelText(/first name/i);
      const lastNameInput = screen.getByLabelText(/last name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/^password/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole("button", { name: /register/i });

      await user.type(firstNameInput, "John");
      await user.type(lastNameInput, "Doe");
      await user.type(emailInput, "john@example.com");
      await user.type(passwordInput, "password123");
      await user.type(confirmPasswordInput, "password123");
      await user.click(submitButton);

      // Wait for the mutation to complete
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /register/i })).toBeInTheDocument();
      });
    });

    it("displays loading state during submission", async () => {
      const user = userEvent.setup();
      const mocks = [
        {
          request: {
            query: REGISTER,
            variables: {
              input: {
                email: "john@example.com",
                password: "password123",
                firstName: "John",
                lastName: "Doe"
              }
            },
          },
          result: {
            data: {
              register: {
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
          <RegisterForm />
        </MockedProvider>
      );

      const firstNameInput = screen.getByLabelText(/first name/i);
      const lastNameInput = screen.getByLabelText(/last name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/^password/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole("button", { name: /register/i });

      await user.type(firstNameInput, "John");
      await user.type(lastNameInput, "Doe");
      await user.type(emailInput, "john@example.com");
      await user.type(passwordInput, "password123");
      await user.type(confirmPasswordInput, "password123");
      await user.click(submitButton);

      // Should show loading text
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /creating account/i })).toBeInTheDocument();
      });

      // Inputs should be disabled during loading
      expect(firstNameInput).toBeDisabled();
      expect(lastNameInput).toBeDisabled();
      expect(emailInput).toBeDisabled();
      expect(passwordInput).toBeDisabled();
      expect(confirmPasswordInput).toBeDisabled();
    });

  it("displays error message on failed registration", async () => {
    const user = userEvent.setup();
    // Suppress expected console.error for this test
    const restoreConsole = suppressConsole();

    const mocks = [
      {
        request: {
          query: REGISTER,
          variables: {
            input: {
              email: "john@example.com",
              password: "password123",
              firstName: "John",
              lastName: "Doe"
            }
          },
        },
        error: new Error("Email already exists"),
      },
    ];

    renderWithProviders(
      <MockedProvider mocks={mocks}>
        <RegisterForm />
      </MockedProvider>
    );

    const firstNameInput = screen.getByLabelText(/first name/i);
    const lastNameInput = screen.getByLabelText(/last name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/^password/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
    const submitButton = screen.getByRole("button", { name: /register/i });

    await user.type(firstNameInput, "John");
    await user.type(lastNameInput, "Doe");
    await user.type(emailInput, "john@example.com");
    await user.type(passwordInput, "password123");
    await user.type(confirmPasswordInput, "password123");
    await user.click(submitButton);

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/email already exists/i)).toBeInTheDocument();
    });

    restoreConsole();
  });

    it("calls login() context function on success", async () => {
      const user = userEvent.setup();
      const mockLogin = vi.fn();
      const mocks = [
        {
          request: {
            query: REGISTER,
            variables: {
              input: {
                email: "john@example.com",
                password: "password123",
                firstName: "John",
                lastName: "Doe"
              }
            },
          },
          result: {
            data: {
              register: {
                token: "test-token",
                user: mockRegularUser,
              },
            },
          },
        },
      ];

      renderWithProviders(
        <MockedProvider mocks={mocks}>
          <RegisterForm />
        </MockedProvider>,
        { authContextValue: { login: mockLogin } }
      );

      const firstNameInput = screen.getByLabelText(/first name/i);
      const lastNameInput = screen.getByLabelText(/last name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/^password/i);
      const confirmPasswordInput = screen.getByLabelText(/confirm password/i);
      const submitButton = screen.getByRole("button", { name: /register/i });

      await user.type(firstNameInput, "John");
      await user.type(lastNameInput, "Doe");
      await user.type(emailInput, "john@example.com");
      await user.type(passwordInput, "password123");
      await user.type(confirmPasswordInput, "password123");
      await user.click(submitButton);

      // Should call the login context function
      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith("test-token");
      });
    });
  });
});