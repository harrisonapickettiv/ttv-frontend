import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckoutForm, type ShippingInfo } from "./CheckoutForm";
import { renderWithProviders } from "@/test/utils";

describe("CheckoutForm", () => {
  const defaultProps = {
    onSubmit: vi.fn(),
    loading: false,
    error: undefined,
  };

  const validShippingInfo: ShippingInfo = {
    shippingName: "John Doe",
    shippingAddress: "123 Main St",
    shippingCity: "New York",
    shippingState: "NY",
    shippingZip: "10001",
    shippingCountry: "USA",
  };

  describe("Form Rendering", () => {
    it("renders all shipping address fields", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      expect(screen.getByLabelText("Full Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Street Address")).toBeInTheDocument();
      expect(screen.getByLabelText("City")).toBeInTheDocument();
      expect(screen.getByLabelText("State/Province")).toBeInTheDocument();
      expect(screen.getByLabelText("ZIP/Postal Code")).toBeInTheDocument();
      expect(screen.getByLabelText("Country")).toBeInTheDocument();
    });

    it("renders submit button with correct text", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      expect(screen.getByRole("button", { name: "Place Order" })).toBeInTheDocument();
    });

    it("renders shipping information heading", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      expect(screen.getByRole("heading", { name: "Shipping Information" })).toBeInTheDocument();
    });
  });

  describe("Form Fields", () => {
    it("has correct default values", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      expect(screen.getByLabelText("Full Name")).toHaveValue("");
      expect(screen.getByLabelText("Street Address")).toHaveValue("");
      expect(screen.getByLabelText("City")).toHaveValue("");
      expect(screen.getByLabelText("State/Province")).toHaveValue("");
      expect(screen.getByLabelText("ZIP/Postal Code")).toHaveValue("");
      expect(screen.getByLabelText("Country")).toHaveValue("USA");
    });

    it("updates form data when fields change", async () => {
      const user = userEvent.setup();
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      const nameInput = screen.getByLabelText("Full Name");
      await user.type(nameInput, "John Doe");

      expect(nameInput).toHaveValue("John Doe");
    });

    it("country select has correct options", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      const countrySelect = screen.getByLabelText("Country");
      expect(countrySelect).toHaveValue("USA");

      // Check that all expected options are present
      expect(screen.getByRole("option", { name: "United States" })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "Canada" })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "United Kingdom" })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "Other" })).toBeInTheDocument();
    });
  });

  describe("Form Submission", () => {
    it("calls onSubmit with form data when form is submitted", async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn().mockResolvedValue(undefined);

      renderWithProviders(<CheckoutForm {...defaultProps} onSubmit={mockOnSubmit} />);

      // Fill out the form
      await user.type(screen.getByLabelText("Full Name"), "John Doe");
      await user.type(screen.getByLabelText("Street Address"), "123 Main St");
      await user.type(screen.getByLabelText("City"), "New York");
      await user.type(screen.getByLabelText("State/Province"), "NY");
      await user.type(screen.getByLabelText("ZIP/Postal Code"), "10001");

      // Submit the form
      const submitButton = screen.getByRole("button", { name: "Place Order" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(validShippingInfo);
      });
    });


  });

  describe("Loading State", () => {
    it("shows loading text on submit button when loading", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} loading={true} />);

      expect(screen.getByRole("button", { name: "Processing..." })).toBeInTheDocument();
    });

    it("disables all form fields when loading", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} loading={true} />);

      expect(screen.getByLabelText("Full Name")).toBeDisabled();
      expect(screen.getByLabelText("Street Address")).toBeDisabled();
      expect(screen.getByLabelText("City")).toBeDisabled();
      expect(screen.getByLabelText("State/Province")).toBeDisabled();
      expect(screen.getByLabelText("ZIP/Postal Code")).toBeDisabled();
      expect(screen.getByLabelText("Country")).toBeDisabled();
    });

    it("disables submit button when loading", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} loading={true} />);

      expect(screen.getByRole("button", { name: "Processing..." })).toBeDisabled();
    });
  });

  describe("Error Handling", () => {
    it("displays error message when error prop is provided", () => {
      const errorMessage = "Payment failed";
      renderWithProviders(<CheckoutForm {...defaultProps} error={errorMessage} />);

      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it("does not display error message when no error", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("displays error with correct styling", () => {
      const errorMessage = "Invalid payment information";
      renderWithProviders(<CheckoutForm {...defaultProps} error={errorMessage} />);

      const alert = screen.getByRole("alert");
      expect(alert).toHaveClass("alert-danger");
    });
  });

  describe("Form Validation", () => {
    it("marks required fields as required", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      expect(screen.getByLabelText("Full Name")).toBeRequired();
      expect(screen.getByLabelText("Street Address")).toBeRequired();
      expect(screen.getByLabelText("City")).toBeRequired();
      expect(screen.getByLabelText("State/Province")).toBeRequired();
      expect(screen.getByLabelText("ZIP/Postal Code")).toBeRequired();
      expect(screen.getByLabelText("Country")).toBeRequired();
    });

    it("has correct input types", () => {
      renderWithProviders(<CheckoutForm {...defaultProps} />);

      expect(screen.getByLabelText("Full Name")).toHaveAttribute("type", "text");
      expect(screen.getByLabelText("Street Address")).toHaveAttribute("type", "text");
      expect(screen.getByLabelText("City")).toHaveAttribute("type", "text");
      expect(screen.getByLabelText("State/Province")).toHaveAttribute("type", "text");
      expect(screen.getByLabelText("ZIP/Postal Code")).toHaveAttribute("type", "text");
    });
  });
});