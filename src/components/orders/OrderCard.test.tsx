import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { OrderCard } from "./OrderCard";

describe("OrderCard", () => {
  const mockOrder = {
    id: "order-123",
    orderNumber: "ORD-2024-001",
    status: "DELIVERED",
    totalAmount: 89.99,
    createdAt: "2024-01-15T10:30:00Z",
    items: [
      {
        id: "item-1",
        quantity: 1,
        game: {
          id: "game-1",
          name: "Catan",
          imageUrl: "https://example.com/catan.jpg",
        },
      },
      {
        id: "item-2",
        quantity: 2,
        game: {
          id: "game-2",
          name: "Ticket to Ride",
          imageUrl: "https://example.com/ttr.jpg",
        },
      },
    ],
  };

  const renderOrderCard = (order = mockOrder) => {
    return render(
      <MemoryRouter>
        <OrderCard order={order} />
      </MemoryRouter>
    );
  };

  describe("Order Information", () => {
    it("renders order number", () => {
      renderOrderCard();
      expect(screen.getByText("Order #ORD-2024-001")).toBeInTheDocument();
    });

    it("renders order date formatted correctly", () => {
      renderOrderCard();
      expect(screen.getByText("1/15/2024")).toBeInTheDocument();
    });

    it("displays order status with correct styling", () => {
      renderOrderCard();
      const statusBadge = screen.getByText("Delivered");
      expect(statusBadge).toBeInTheDocument();
      expect(statusBadge).toHaveClass("badge", "bg-success");
    });

    it("displays different status variants correctly", () => {
      const pendingOrder = { ...mockOrder, status: "PENDING" };
      renderOrderCard(pendingOrder);
      const statusBadge = screen.getByText("Pending");
      expect(statusBadge).toHaveClass("badge", "bg-warning");
    });

    it("shows order total formatted as currency", () => {
      renderOrderCard();
      expect(screen.getByText("$89.99")).toBeInTheDocument();
    });
  });

  describe("Item Display", () => {
    it("calculates and displays total item count", () => {
      renderOrderCard();
      expect(screen.getByText("3")).toBeInTheDocument(); // 1 + 2 items
    });

    it("displays game thumbnails", () => {
      renderOrderCard();
      const images = screen.getAllByRole("img");
      expect(images).toHaveLength(2);
      expect(images[0]).toHaveAttribute("src", "https://example.com/catan.jpg");
      expect(images[0]).toHaveAttribute("alt", "Catan");
      expect(images[1]).toHaveAttribute("src", "https://example.com/ttr.jpg");
      expect(images[1]).toHaveAttribute("alt", "Ticket to Ride");
    });

    it("shows placeholder for games without images", () => {
      const orderWithoutImages = {
        ...mockOrder,
        items: [
          {
            id: "item-1",
            quantity: 1,
            game: {
              id: "game-1",
              name: "Catan",
              imageUrl: null,
            },
          },
        ],
      };
      renderOrderCard(orderWithoutImages);
      expect(screen.getByText("N/A")).toBeInTheDocument();
    });

    it("shows overflow indicator when more than 5 items", () => {
      const orderWithManyItems = {
        ...mockOrder,
        items: Array.from({ length: 7 }, (_, i) => ({
          id: `item-${i}`,
          quantity: 1,
          game: {
            id: `game-${i}`,
            name: `Game ${i}`,
            imageUrl: `https://example.com/game${i}.jpg`,
          },
        })),
      };
      renderOrderCard(orderWithManyItems);
      expect(screen.getByText("+2")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("links to order detail page", () => {
      renderOrderCard();
      const link = screen.getByRole("link", { name: "View Details" });
      expect(link).toHaveAttribute("href", "/orders/order-123");
    });
  });

  describe("Edge Cases", () => {
    it("handles zero total amount", () => {
      const freeOrder = { ...mockOrder, totalAmount: 0 };
      renderOrderCard(freeOrder);
      expect(screen.getByText("$0.00")).toBeInTheDocument();
    });

    it("handles single item order", () => {
      const singleItemOrder = {
        ...mockOrder,
        items: [mockOrder.items[0]],
      };
      renderOrderCard(singleItemOrder);
      expect(screen.getByText("1")).toBeInTheDocument();
    });

    it("handles unknown status gracefully", () => {
      const unknownStatusOrder = { ...mockOrder, status: "UNKNOWN" };
      renderOrderCard(unknownStatusOrder);
      const statusBadge = screen.getByText("Unknown");
      expect(statusBadge).toHaveClass("badge", "bg-secondary");
    });
  });
});