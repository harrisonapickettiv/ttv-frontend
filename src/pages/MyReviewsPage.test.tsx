import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { MyReviewsPage } from "./MyReviewsPage";

// Mock hooks
vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: vi.fn(),
  useMutation: vi.fn(),
}));

import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@apollo/client/react";

// Mock components
vi.mock("@/components/common/Loading", () => ({
  Loading: () => <div data-testid="loading">Loading...</div>,
}));

vi.mock("@/components/common/ConfirmModal", () => ({
  ConfirmModal: ({ show, title, message, onConfirm, onCancel }: any) => show ? (
    <div data-testid="confirm-modal">
      <div>{title}</div>
      <div>{message}</div>
      <button onClick={onConfirm}>Confirm</button>
      <button onClick={onCancel}>Cancel</button>
    </div>
  ) : null,
}));

vi.mock("@/components/reviews/ReviewForm", () => ({
  ReviewForm: ({ onSubmit, initialData }: any) => (
    <div data-testid="review-form">
      <button onClick={() => onSubmit({ rating: 5, title: "Updated", comment: "Updated comment" })}>
        Submit
      </button>
    </div>
  ),
}));

// Mock data
const mockUser = {
  id: "user-1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  role: "USER",
};

const mockReview = {
  id: "review-1",
  rating: 4,
  title: "Great game!",
  comment: "This is an amazing board game with great mechanics.",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  game: {
    id: "game-1",
    name: "Catan",
    imageUrl: "https://example.com/catan.jpg",
  },
};

const renderMyReviewsPage = (user = mockUser, queryResult = { data: { myReviews: [mockReview] }, loading: false, error: undefined }) => {
  const mockUseAuth = vi.mocked(useAuth);
  const mockUseQuery = vi.mocked(useQuery);
  const mockUseMutation = vi.mocked(useMutation);

  mockUseAuth.mockReturnValue({
    user,
    token: "mock-token",
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    loading: false,
  });

  mockUseQuery.mockReturnValue(queryResult);

  const deleteMutationMock = vi.fn();
  const updateMutationMock = vi.fn();
  mockUseMutation.mockReturnValueOnce([deleteMutationMock]);
  mockUseMutation.mockReturnValueOnce([updateMutationMock, { loading: false }]);

  return { deleteMutationMock, updateMutationMock, ...render(
    <BrowserRouter>
      <MyReviewsPage />
    </BrowserRouter>
  ) };
};

describe("MyReviewsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Authentication", () => {
    it("shows login prompt when not authenticated", () => {
      renderMyReviewsPage(null);
      expect(screen.getByText(/Please/)).toBeInTheDocument();
      expect(screen.getByText("log in")).toBeInTheDocument();
      expect(screen.getByText(/to view your reviews/)).toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderMyReviewsPage(mockUser, { data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderMyReviewsPage(mockUser, { data: undefined, loading: false, error: new Error("Failed to load reviews") });
      expect(screen.getByText("Error loading reviews: Failed to load reviews")).toBeInTheDocument();
    });
  });

  describe("Empty Reviews", () => {
    it("shows empty reviews message when no reviews", () => {
      renderMyReviewsPage(mockUser, { data: { myReviews: [] }, loading: false, error: undefined });
      expect(screen.getByText("My Reviews")).toBeInTheDocument();
      expect(screen.getByText(/You haven't written any reviews yet/)).toBeInTheDocument();
      expect(screen.getByText("Browse games")).toBeInTheDocument();
    });
  });

  describe("Reviews Display", () => {
    it("renders page title", () => {
      renderMyReviewsPage();
      expect(screen.getByText("My Reviews")).toBeInTheDocument();
    });

    it("displays review count", () => {
      renderMyReviewsPage();
      expect(screen.getByText("You have written 1 review")).toBeInTheDocument();
    });

    it("displays multiple reviews count", () => {
      const multipleReviews = [mockReview, { ...mockReview, id: "review-2" }];
      renderMyReviewsPage(mockUser, { data: { myReviews: multipleReviews }, loading: false, error: undefined });
      expect(screen.getByText("You have written 2 reviews")).toBeInTheDocument();
    });

    it("displays review cards", () => {
      renderMyReviewsPage();
      expect(screen.getByText("Catan")).toBeInTheDocument();
      expect(screen.getByText("Great game!")).toBeInTheDocument();
      expect(screen.getByText("This is an amazing board game with great mechanics.")).toBeInTheDocument();
    });



    it("displays edit and delete buttons", () => {
      renderMyReviewsPage();
      expect(screen.getByText("Edit")).toBeInTheDocument();
      expect(screen.getByText("Delete")).toBeInTheDocument();
    });
  });


});