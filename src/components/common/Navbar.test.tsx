import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppNavbar } from "./Navbar";
import { renderWithProviders } from "@/test/utils";
import {
  mockRegularUser,
  mockAdminUser,
  mockCartItem1,
} from "@/test/mockData";

describe("AppNavbar", () => {
  describe("Brand and Logo", () => {
    it("renders brand name and logo", () => {
      renderWithProviders(<AppNavbar />);

      expect(screen.getByText("Tabletop Vault")).toBeInTheDocument();
    });

    it("brand links to home page", () => {
      renderWithProviders(<AppNavbar />);

      const brandLink = screen.getByText("Tabletop Vault").closest("a");
      expect(brandLink).toHaveAttribute("href", "/");
    });
  });

  describe("Navigation Links", () => {
    it("renders Games link", () => {
      renderWithProviders(<AppNavbar />);

      const gamesLink = screen.getByRole("link", { name: /games/i });
      expect(gamesLink).toBeInTheDocument();
      expect(gamesLink).toHaveAttribute("href", "/games");
    });

    it("renders cart link", () => {
      renderWithProviders(<AppNavbar />);

      // Cart icon is present but may not have accessible name
      const cartLink = screen.getByRole("link", { name: "" });
      expect(cartLink).toHaveAttribute("href", "/cart");
    });
  });

  describe("Cart Badge", () => {
    it("displays cart item count when items exist", () => {
      const mockCart = {
        id: "cart-1",
        items: [mockCartItem1],
      };

      renderWithProviders(<AppNavbar />, { cart: mockCart });

      // Should display item count badge (quantity from mockCartItem1)
      expect(screen.getByText(mockCartItem1.quantity.toString())).toBeInTheDocument();
    });

    it("does not display badge when cart is empty", () => {
      const emptyCart = {
        id: "cart-1",
        items: [],
      };

      renderWithProviders(<AppNavbar />, { cart: emptyCart });

      // Badge should not be present
      expect(screen.queryByText("0")).not.toBeInTheDocument();
    });
  });

  describe("Authentication - Logged Out", () => {
    it("shows login link when user is not authenticated", () => {
      renderWithProviders(<AppNavbar />, { user: null });

      const loginLink = screen.getByRole("link", { name: /login/i });
      expect(loginLink).toBeInTheDocument();
      expect(loginLink).toHaveAttribute("href", "/login");
    });

    it("does not show account or logout links when logged out", () => {
      renderWithProviders(<AppNavbar />, { user: null });

      expect(screen.queryByText(/account/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/logout/i)).not.toBeInTheDocument();
    });
  });

  describe("Authentication - Regular User", () => {
    it("shows account link when user is logged in", () => {
      renderWithProviders(<AppNavbar />, { user: mockRegularUser });

      const accountLink = screen.getByRole("link", { name: /account/i });
      expect(accountLink).toBeInTheDocument();
      expect(accountLink).toHaveAttribute("href", "/dashboard");
    });

    it("shows logout button when user is logged in", () => {
      renderWithProviders(<AppNavbar />, { user: mockRegularUser });

      const logoutButton = screen.getByRole("button", { name: /logout/i });
      expect(logoutButton).toBeInTheDocument();
    });

    it("does not show admin link for regular users", () => {
      renderWithProviders(<AppNavbar />, { user: mockRegularUser });

      expect(screen.queryByText(/admin/i)).not.toBeInTheDocument();
    });

    it("does not show login link when user is authenticated", () => {
      renderWithProviders(<AppNavbar />, { user: mockRegularUser });

      expect(screen.queryByRole("link", { name: /^login$/i })).not.toBeInTheDocument();
    });

    it("calls logout function when logout is clicked", async () => {
      const user = userEvent.setup();
      const mockLogout = vi.fn();

      renderWithProviders(<AppNavbar />, {
        user: mockRegularUser,
        authContextValue: { logout: mockLogout },
      });

      const logoutButton = screen.getByRole("button", { name: /logout/i });
      await user.click(logoutButton);

      expect(mockLogout).toHaveBeenCalledOnce();
    });
  });

  describe("Authentication - Admin User", () => {
    it("shows admin link for admin users", () => {
      renderWithProviders(<AppNavbar />, { user: mockAdminUser });

      const adminLink = screen.getByRole("link", { name: /admin/i });
      expect(adminLink).toBeInTheDocument();
      expect(adminLink).toHaveAttribute("href", "/admin");
    });

    it("shows both account and admin links for admin users", () => {
      renderWithProviders(<AppNavbar />, { user: mockAdminUser });

      expect(screen.getByRole("link", { name: /account/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /admin/i })).toBeInTheDocument();
    });
  });

  describe("Navbar Toggle", () => {
    it("renders navbar toggle button for mobile", () => {
      renderWithProviders(<AppNavbar />);

      const toggle = screen.getByRole("button", { name: /toggle navigation/i });
      expect(toggle).toBeInTheDocument();
    });
  });
});
