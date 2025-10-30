import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReviewForm, ReviewFormData } from "./ReviewForm";

describe("ReviewForm", () => {
  const mockOnSubmit = vi.fn();
  const defaultProps = {
    onSubmit: mockOnSubmit,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderReviewForm = (props = {}) => {
    return render(<ReviewForm {...defaultProps} {...props} />);
  };

  describe("Rating Selector", () => {
    it("renders 5 star rating buttons", () => {
      renderReviewForm();
      const starButtons = screen.getAllByRole("button");
      expect(starButtons).toHaveLength(6); // 5 stars + submit button
    });

    it("renders rating label", () => {
      renderReviewForm();
      expect(screen.getByText("Rating *")).toBeInTheDocument();
    });
  });

  describe("Form Fields", () => {
    it("renders title input field", () => {
      renderReviewForm();
      const titleInput = screen.getByPlaceholderText("Sum up your review in one line");
      expect(titleInput).toBeInTheDocument();
      expect(titleInput).toHaveAttribute("maxLength", "100");
    });

    it("renders comment textarea", () => {
      renderReviewForm();
      const commentTextarea = screen.getByPlaceholderText("Share your thoughts about this game...");
      expect(commentTextarea).toBeInTheDocument();
      expect(commentTextarea).toHaveAttribute("maxLength", "1000");
    });

    it("shows character count for comment", async () => {
      const user = userEvent.setup();
      renderReviewForm();

      const commentTextarea = screen.getByPlaceholderText("Share your thoughts about this game...");
      await user.type(commentTextarea, "This is a test comment");

      expect(screen.getByText("22/1000 characters")).toBeInTheDocument();
    });

    it("enforces character limits", async () => {
      const user = userEvent.setup();
      renderReviewForm();

      const titleInput = screen.getByPlaceholderText("Sum up your review in one line");
      await user.type(titleInput, "a".repeat(101)); // Exceed limit

      expect(titleInput).toHaveValue("a".repeat(100)); // Should be truncated
    });
  });

  describe("Form Submission", () => {
    it("prevents submission without rating", async () => {
      const user = userEvent.setup();
      renderReviewForm();

      const submitButton = screen.getByRole("button", { name: "Submit Review" });
      expect(submitButton).toBeDisabled();

      await user.type(screen.getByPlaceholderText("Sum up your review in one line"), "Great game!");
      await user.type(screen.getByPlaceholderText("Share your thoughts about this game..."), "Really enjoyed it");

      // Still disabled without rating
      expect(submitButton).toBeDisabled();
    });

    it("calls onSubmit with form data when submitted", async () => {
      const user = userEvent.setup();
      mockOnSubmit.mockResolvedValue(undefined);

      // Render with initial rating to enable submit button
      renderReviewForm({ initialData: { rating: 5, title: "", comment: "" } });

      await user.type(screen.getByPlaceholderText("Sum up your review in one line"), "Amazing Game!");
      await user.type(screen.getByPlaceholderText("Share your thoughts about this game..."), "Best game ever");

      const submitButton = screen.getByRole("button", { name: "Update Review" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          rating: 5,
          title: "Amazing Game!",
          comment: "Best game ever",
        });
      });
    });

    it("shows loading state when loading prop is true", () => {
      renderReviewForm({ loading: true, initialData: { rating: 4, title: "", comment: "" } });

      expect(screen.getByRole("button", { name: "Submitting..." })).toBeInTheDocument();
    });

    it("disables form fields when loading", () => {
      renderReviewForm({ loading: true, initialData: { rating: 4, title: "Test", comment: "Test comment" } });

      const titleInput = screen.getByDisplayValue("Test");
      const commentTextarea = screen.getByDisplayValue("Test comment");

      expect(titleInput).toBeDisabled();
      expect(commentTextarea).toBeDisabled();
    });
  });

  describe("Error Handling", () => {
    it("displays error message when provided", () => {
      renderReviewForm({ error: "Failed to submit review" });
      expect(screen.getByText("Failed to submit review")).toBeInTheDocument();
    });

    it("does not display error message when no error", () => {
      renderReviewForm();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("Edit Mode", () => {
    const initialData = {
      rating: 4,
      title: "Good Game",
      comment: "Enjoyed playing it",
    };

    it("pre-fills form when editing existing review", () => {
      renderReviewForm({ initialData });

      expect(screen.getByText("4 out of 5 stars")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Good Game")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Enjoyed playing it")).toBeInTheDocument();
    });

    it("shows update button text when editing", () => {
      renderReviewForm({ initialData });
      expect(screen.getByRole("button", { name: "Update Review" })).toBeInTheDocument();
    });

    it("shows submit button text when creating", () => {
      renderReviewForm();
      expect(screen.getByRole("button", { name: "Submit Review" })).toBeInTheDocument();
    });
  });

  describe("Form State Management", () => {
    it("maintains form state when re-rendered with same props", async () => {
      const user = userEvent.setup();
      const { rerender } = renderReviewForm();

      // Fill out form
      await user.type(screen.getByPlaceholderText("Sum up your review in one line"), "Test Title");

      // Rerender with same props
      rerender(<ReviewForm {...defaultProps} />);

      // Form state should be maintained (current component behavior)
      expect(screen.getByDisplayValue("Test Title")).toBeInTheDocument();
    });
  });
});