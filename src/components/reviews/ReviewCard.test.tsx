import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReviewCard } from "./ReviewCard";

describe("ReviewCard", () => {
  const mockReview = {
    id: "review-123",
    rating: 4,
    title: "Great Game!",
    comment: "Really enjoyed playing this with friends.",
    createdAt: "2024-01-15T10:30:00Z",
    user: {
      id: "user-456",
      firstName: "John",
      lastName: "Doe",
    },
  };

  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();

  const renderReviewCard = (props = {}) => {
    return render(
      <ReviewCard
        review={mockReview}
        currentUserId="user-456"
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        {...props}
      />
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Review Display", () => {
    it("renders reviewer name", () => {
      renderReviewCard();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    it("renders review title when present", () => {
      renderReviewCard();
      expect(screen.getByRole("heading", { name: "Great Game!" })).toBeInTheDocument();
    });

    it("does not render title when null", () => {
      const reviewWithoutTitle = { ...mockReview, title: null };
      renderReviewCard({ review: reviewWithoutTitle });
      expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    });

    it("renders review comment when present", () => {
      renderReviewCard();
      expect(screen.getByText("Really enjoyed playing this with friends.")).toBeInTheDocument();
    });

    it("does not render comment when null", () => {
      const reviewWithoutComment = { ...mockReview, comment: null };
      renderReviewCard({ review: reviewWithoutComment });
      expect(screen.queryByText("Really enjoyed playing this with friends.")).not.toBeInTheDocument();
    });

    it("displays rating with star icon", () => {
      renderReviewCard();
      expect(screen.getByText("4/5")).toBeInTheDocument();
      // Check that star icon is present (FontAwesome icon)
      const starIcon = document.querySelector('svg[data-icon="star"]');
      expect(starIcon).toBeInTheDocument();
    });

    it("formats date correctly", () => {
      renderReviewCard();
      expect(screen.getByText("January 15, 2024")).toBeInTheDocument();
    });
  });

  describe("Action Buttons", () => {
    it("shows edit and delete buttons for own review", () => {
      renderReviewCard();
      const buttons = screen.getAllByRole("button");

      // Should have 2 buttons: edit and delete
      expect(buttons).toHaveLength(2);

      // Check for the specific icon buttons
      const editIcon = document.querySelector('svg[data-icon="pen-to-square"]');
      const deleteIcon = document.querySelector('svg[data-icon="trash"]');

      expect(editIcon).toBeInTheDocument();
      expect(deleteIcon).toBeInTheDocument();
    });

    it("hides edit and delete buttons for other users' reviews", () => {
      renderReviewCard({ currentUserId: "different-user" });
      const editIcon = document.querySelector('svg[data-icon="pen-to-square"]');
      const deleteIcon = document.querySelector('svg[data-icon="trash"]');

      expect(editIcon).not.toBeInTheDocument();
      expect(deleteIcon).not.toBeInTheDocument();
    });

    it("hides buttons when onEdit and onDelete are not provided", () => {
      renderReviewCard({ onEdit: undefined, onDelete: undefined });
      const editIcon = document.querySelector('svg[data-icon="pen-to-square"]');
      const deleteIcon = document.querySelector('svg[data-icon="trash"]');

      expect(editIcon).not.toBeInTheDocument();
      expect(deleteIcon).not.toBeInTheDocument();
    });

    it("calls onEdit when edit button is clicked", async () => {
      const user = userEvent.setup();
      renderReviewCard();

      const editButton = document.querySelector('button svg[data-icon="pen-to-square"]')?.parentElement as HTMLButtonElement;
      expect(editButton).toBeInTheDocument();
      await user.click(editButton);

      expect(mockOnEdit).toHaveBeenCalledWith("review-123");
    });

    it("calls onDelete when delete button is clicked", async () => {
      const user = userEvent.setup();
      renderReviewCard();

      const deleteButton = document.querySelector('button svg[data-icon="trash"]')?.parentElement as HTMLButtonElement;
      expect(deleteButton).toBeInTheDocument();
      await user.click(deleteButton);

      expect(mockOnDelete).toHaveBeenCalledWith("review-123");
    });
  });

  describe("Different Ratings", () => {
    it("displays rating of 1 correctly", () => {
      const reviewWithLowRating = { ...mockReview, rating: 1 };
      renderReviewCard({ review: reviewWithLowRating });
      expect(screen.getByText("1/5")).toBeInTheDocument();
    });

    it("displays rating of 5 correctly", () => {
      const reviewWithHighRating = { ...mockReview, rating: 5 };
      renderReviewCard({ review: reviewWithHighRating });
      expect(screen.getByText("5/5")).toBeInTheDocument();
    });
  });

  describe("User Information", () => {
    it("displays full name correctly", () => {
      const reviewWithDifferentName = {
        ...mockReview,
        user: { id: "user-789", firstName: "Jane", lastName: "Smith" }
      };
      renderReviewCard({ review: reviewWithDifferentName });
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    });

    it("handles different current user correctly", () => {
      renderReviewCard({ currentUserId: "user-789" });
      const editButton = screen.queryByRole("button", { name: /edit/i });
      expect(editButton).not.toBeInTheDocument();
    });
  });
});