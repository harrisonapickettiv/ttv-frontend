import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartItem } from "./CartItem";
import { renderWithProviders } from "@/test/utils";
import { mockCartItem1, mockCartItem2 } from "@/test/mockData";

describe("CartItem", () => {
  const defaultProps = {
    item: mockCartItem1,
    onUpdateQuantity: vi.fn(),
    onRemove: vi.fn(),
  };

  describe("Basic Rendering", () => {
    it("renders game name and publisher", () => {
      renderWithProviders(<CartItem {...defaultProps} />);

      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.getByText("Catan Studio")).toBeInTheDocument();
    });

    it("renders game price", () => {
      renderWithProviders(<CartItem {...defaultProps} />);

      expect(screen.getByText("$44.99")).toBeInTheDocument();
    });

    it("renders quantity input with correct value", () => {
      renderWithProviders(<CartItem {...defaultProps} />);

      const quantityInput = screen.getByDisplayValue("2");
      expect(quantityInput).toBeInTheDocument();
    });

    it("renders subtotal correctly", () => {
      renderWithProviders(<CartItem {...defaultProps} />);

      // 44.99 * 2 = 89.98
      expect(screen.getByText("$89.98")).toBeInTheDocument();
    });
  });

  describe("Game Image", () => {
    it("renders game image when available", () => {
      renderWithProviders(<CartItem {...defaultProps} />);

      const image = screen.getByAltText("Catan");
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute("src", "https://example.com/catan.jpg");
    });

    it("shows placeholder when no image available", () => {
      const itemWithoutImage = {
        ...mockCartItem1,
        game: { ...mockCartItem1.game, imageUrl: null },
      };

      renderWithProviders(<CartItem {...defaultProps} item={itemWithoutImage} />);

      expect(screen.getByText("No Image")).toBeInTheDocument();
    });

    it("links to game detail page", () => {
      renderWithProviders(<CartItem {...defaultProps} />);

      const links = screen.getAllByRole("link");
      const gameLink = links.find(link => link.getAttribute("href") === "/games/game-1");
      expect(gameLink).toBeInTheDocument();
    });
  });

  describe("Stock Warnings", () => {
    it("shows stock warning when stock is low", () => {
      const lowStockItem = {
        ...mockCartItem1,
        game: { ...mockCartItem1.game, stock: 5 },
      };

      renderWithProviders(<CartItem {...defaultProps} item={lowStockItem} />);

      expect(screen.getByText("Only 5 left")).toBeInTheDocument();
    });

    it("does not show stock warning when stock is sufficient", () => {
      renderWithProviders(<CartItem {...defaultProps} />);

      expect(screen.queryByText(/Only \d+ left/)).not.toBeInTheDocument();
    });
  });

  describe("Quantity Management", () => {
    it("calls onUpdateQuantity when quantity changes", async () => {
      const mockUpdateQuantity = vi.fn().mockResolvedValue(undefined);

      renderWithProviders(
        <CartItem {...defaultProps} onUpdateQuantity={mockUpdateQuantity} />
      );

      const quantityInput = screen.getByDisplayValue("2");

      // Fire change event directly
      fireEvent.change(quantityInput, { target: { value: "3" } });

      // Wait for the async call to complete
      await waitFor(() => {
        expect(mockUpdateQuantity).toHaveBeenCalledWith("cart-item-1", 3);
      });
    });

    it("validates minimum quantity of 1", async () => {
      const user = userEvent.setup();
      const mockUpdateQuantity = vi.fn();

      renderWithProviders(
        <CartItem {...defaultProps} onUpdateQuantity={mockUpdateQuantity} />
      );

      const quantityInput = screen.getByDisplayValue("2");
      await user.clear(quantityInput);
      await user.type(quantityInput, "0");

      // Should not call update for invalid quantity (less than 1)
      await waitFor(() => {
        expect(mockUpdateQuantity).not.toHaveBeenCalled();
      });
    });

    it("validates maximum quantity based on stock", async () => {
      const user = userEvent.setup();
      const mockUpdateQuantity = vi.fn();

      renderWithProviders(
        <CartItem {...defaultProps} onUpdateQuantity={mockUpdateQuantity} />
      );

      const quantityInput = screen.getByDisplayValue("2");
      await user.clear(quantityInput);
      await user.type(quantityInput, "20"); // More than stock (10)

      // Should not call update for invalid quantity
      await waitFor(() => {
        expect(mockUpdateQuantity).not.toHaveBeenCalled();
      });
    });
  });

  describe("Remove Functionality", () => {
    it("calls onRemove when remove button clicked", async () => {
      const user = userEvent.setup();
      const mockRemove = vi.fn().mockResolvedValue(undefined);

      renderWithProviders(<CartItem {...defaultProps} onRemove={mockRemove} />);

      const removeButton = screen.getByRole("button");
      await user.click(removeButton);

      await waitFor(() => {
        expect(mockRemove).toHaveBeenCalledWith("cart-item-1");
      });
    });
  });

  describe("Loading States", () => {
    it("disables quantity input during update", async () => {
      const user = userEvent.setup();
      const mockUpdateQuantity = vi.fn().mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 100))
      );

      renderWithProviders(
        <CartItem {...defaultProps} onUpdateQuantity={mockUpdateQuantity} />
      );

      const quantityInput = screen.getByDisplayValue("2");

      // Fire change event to trigger the update
      fireEvent.change(quantityInput, { target: { value: "3" } });

      // Input should be disabled during the async operation
      await waitFor(() => {
        expect(quantityInput).toBeDisabled();
      });

      // Should be enabled again after operation completes
      await waitFor(() => {
        expect(quantityInput).not.toBeDisabled();
      });
    });

    it("disables remove button during removal", async () => {
      const user = userEvent.setup();
      const mockRemove = vi.fn().mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 100))
      );

      renderWithProviders(<CartItem {...defaultProps} onRemove={mockRemove} />);

      const removeButton = screen.getByRole("button");
      await user.click(removeButton);

      // Button should be disabled during the async operation
      expect(removeButton).toBeDisabled();

      // Should be enabled again after operation completes
      await waitFor(() => {
        expect(removeButton).not.toBeDisabled();
      });
    });
  });
});