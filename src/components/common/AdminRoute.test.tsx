import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { AdminRoute } from "./AdminRoute";
import { renderWithProviders } from "@/test/utils";
import { mockRegularUser, mockAdminUser } from "@/test/mockData";

describe("AdminRoute", () => {
  const TestComponent = () => <div>Protected Admin Content</div>;

  describe("Loading State", () => {
    it("shows loading component while auth is loading", () => {
      renderWithProviders(
        <AdminRoute>
          <TestComponent />
        </AdminRoute>,
        { authLoading: true }
      );

      expect(screen.getByRole("status")).toBeInTheDocument();
      expect(screen.getByText("Loading...")).toBeInTheDocument();
      expect(
        screen.queryByText("Protected Admin Content")
      ).not.toBeInTheDocument();
    });
  });

  describe("Unauthenticated User", () => {
    it("redirects to login when user is not authenticated", () => {
      renderWithProviders(
        <AdminRoute>
          <TestComponent />
        </AdminRoute>,
        { user: null, authLoading: false, initialRoute: "/admin" }
      );

      // Should not render protected content
      expect(
        screen.queryByText("Protected Admin Content")
      ).not.toBeInTheDocument();

      // Should redirect - we can't easily test the redirect in this setup,
      // but we can verify the content is not shown
    });
  });

  describe("Non-Admin User", () => {
    it("redirects to home when user is not an admin", () => {
      renderWithProviders(
        <AdminRoute>
          <TestComponent />
        </AdminRoute>,
        { user: mockRegularUser, authLoading: false, initialRoute: "/admin" }
      );

      // Should not render protected content for non-admin
      expect(
        screen.queryByText("Protected Admin Content")
      ).not.toBeInTheDocument();
    });
  });

  describe("Admin User", () => {
    it("renders children when user is an admin", () => {
      renderWithProviders(
        <AdminRoute>
          <TestComponent />
        </AdminRoute>,
        { user: mockAdminUser, authLoading: false }
      );

      // Should render protected content for admin
      expect(screen.getByText("Protected Admin Content")).toBeInTheDocument();
    });

    it("renders multiple children for admin users", () => {
      renderWithProviders(
        <AdminRoute>
          <div>Admin Section 1</div>
          <div>Admin Section 2</div>
        </AdminRoute>,
        { user: mockAdminUser, authLoading: false }
      );

      expect(screen.getByText("Admin Section 1")).toBeInTheDocument();
      expect(screen.getByText("Admin Section 2")).toBeInTheDocument();
    });
  });

  describe("Role Validation", () => {
    it("only accepts ADMIN role, not other roles", () => {
      const userWithWrongRole = {
        ...mockRegularUser,
        role: "MODERATOR" as any,
      };

      renderWithProviders(
        <AdminRoute>
          <TestComponent />
        </AdminRoute>,
        { user: userWithWrongRole, authLoading: false }
      );

      // Should not render content for non-ADMIN roles
      expect(
        screen.queryByText("Protected Admin Content")
      ).not.toBeInTheDocument();
    });
  });
});
