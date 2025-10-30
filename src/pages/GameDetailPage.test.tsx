import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { GameDetailPage } from "./GameDetailPage";
import { GET_GAME } from "@/apollo/queries/games";
import { CREATE_REVIEW, UPDATE_REVIEW, DELETE_REVIEW } from "@/apollo/queries/reviews";

// Mock hooks
vi.mock("@/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/hooks/useCart", () => ({
  useCart: vi.fn(),
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: vi.fn(),
  useMutation: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useParams: vi.fn(),
    useNavigate: vi.fn(),
  };
});

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useQuery, useMutation } from "@apollo/client/react";
import { useParams, useNavigate } from "react-router-dom";

// Mock components
vi.mock("@/components/common/Loading", () => ({
  Loading: () => <div data-testid="loading">Loading...</div>,
}));

vi.mock("@/components/reviews/ReviewForm", () => ({
  ReviewForm: ({ onSubmit, loading, error, initialData }: any) => (
    <div data-testid="review-form">
      <button
        data-testid="submit-review"
        onClick={() => onSubmit({ rating: 5, title: "Great game", comment: "Love it!" })}
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit Review"}
      </button>
      {error && <div data-testid="review-error">{error}</div>}
      {initialData && <div data-testid="initial-data">{JSON.stringify(initialData)}</div>}
    </div>
  ),
}));

vi.mock("@/components/reviews/ReviewCard", () => ({
  ReviewCard: ({ review, currentUserId, onEdit, onDelete }: any) => (
    <div data-testid={`review-${review.id}`}>
      <div>{review.user.firstName} {review.user.lastName}</div>
      <div>Rating: {review.rating}</div>
      <div>{review.comment}</div>
      {currentUserId === review.user.id && (
        <div>
          <button data-testid={`edit-${review.id}`} onClick={() => onEdit(review.id)}>
            Edit
          </button>
          <button data-testid={`delete-${review.id}`} onClick={() => onDelete(review.id)}>
            Delete
          </button>
        </div>
      )}
    </div>
  ),
}));

// Mock data
const mockGame = {
  id: "game-1",
  name: "Catan",
  description: "A great strategy game",
  minPlayers: 3,
  maxPlayers: 4,
  playtime: 60,
  price: 44.99,
  stock: 10,
  imageUrl: "https://example.com/catan.jpg",
  averageRating: 4.5,
  reviewCount: 2,
  publisher: {
    id: "pub-1",
    name: "Catan Studio",
    country: "Germany",
    website: "https://catan.com",
  },
  categories: [
    { id: "cat-1", name: "Strategy", slug: "strategy", description: "Strategy games" },
  ],
  mechanics: [
    { id: "mech-1", name: "Trading", slug: "trading", description: "Trading mechanics" },
  ],
  designers: [
    { id: "des-1", name: "Klaus Teuber", bio: "Game designer", website: "https://klaus.com" },
  ],
  reviews: [
    {
      id: "review-1",
      rating: 5,
      title: "Amazing",
      comment: "Best game ever!",
      createdAt: "2025-01-15T10:00:00Z",
      user: { id: "user-1", firstName: "John", lastName: "Doe" },
    },
    {
      id: "review-2",
      rating: 4,
      title: "Good",
      comment: "Really fun game",
      createdAt: "2025-01-14T10:00:00Z",
      user: { id: "user-2", firstName: "Jane", lastName: "Smith" },
    },
  ],
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
};

const mockUser = {
  id: "user-1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  role: "USER",
};

const mockGameQuery = {
  request: {
    query: GET_GAME,
    variables: { id: "game-1" },
  },
  result: {
    data: { game: mockGame },
  },
};

const mockErrorQuery = {
  request: {
    query: GET_GAME,
    variables: { id: "game-1" },
  },
  error: new Error("Game not found"),
};

const mockEmptyQuery = {
  request: {
    query: GET_GAME,
    variables: { id: "game-1" },
  },
  result: {
    data: { game: null },
  },
};

const renderGameDetailPage = (queryResult = { data: { game: mockGame }, loading: false, error: undefined }, user = mockUser, gameId = "game-1", cartOptions = {}, navigateFn = vi.fn(), authOptions = {}) => {
  const mockUseParams = vi.mocked(useParams);
  const mockUseNavigate = vi.mocked(useNavigate);
  const mockUseAuth = vi.mocked(useAuth);
  const mockUseCart = vi.mocked(useCart);
  const mockUseQuery = vi.mocked(useQuery);
  const mockUseMutation = vi.mocked(useMutation);

  mockUseParams.mockReturnValue({ id: gameId });
  mockUseNavigate.mockReturnValue(navigateFn);
  mockUseAuth.mockReturnValue({
    user,
    token: user ? "mock-token" : null,
    login: vi.fn(),
    logout: vi.fn(),
    setUser: vi.fn(),
    loading: false,
    ...authOptions,
  });
  mockUseCart.mockReturnValue({
    addToCart: vi.fn().mockResolvedValue(undefined),
    itemCount: 0,
    totalPrice: 0,
    items: [],
    loading: false,
    ...cartOptions,
  });

  mockUseQuery.mockReturnValue(queryResult);

  // Mock the three mutations used in the component
  let mutationCallCount = 0;
  mockUseMutation.mockImplementation(() => {
    mutationCallCount++;
    if (mutationCallCount === 1) {
      // CREATE_REVIEW mutation
      return [
        vi.fn().mockResolvedValue({ data: { createReview: { id: "new-review" } } }),
        { loading: false, error: undefined }
      ];
    } else if (mutationCallCount === 2) {
      // UPDATE_REVIEW mutation
      return [
        vi.fn().mockResolvedValue({ data: { updateReview: { id: "review-1" } } }),
        { loading: false, error: undefined }
      ];
    } else {
      // DELETE_REVIEW mutation
      return [
        vi.fn().mockResolvedValue({ data: true }),
        { loading: false, error: undefined }
      ];
    }
  });

  return render(
    <BrowserRouter>
      <GameDetailPage />
    </BrowserRouter>
  );
};

describe("GameDetailPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Loading State", () => {
    it("shows loading component when loading", () => {
      renderGameDetailPage({ data: undefined, loading: true, error: undefined });
      expect(screen.getByTestId("loading")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("shows error message when query fails", () => {
      renderGameDetailPage({ data: undefined, loading: false, error: new Error("Game not found") });
      expect(screen.getByText("Error loading game: Game not found")).toBeInTheDocument();
    });

    it("shows game not found message when game is null", () => {
      renderGameDetailPage({ data: { game: null }, loading: false, error: undefined });
      expect(screen.getByText("Game not found")).toBeInTheDocument();
    });
  });

  describe("Game Display", () => {
    it("renders game title", () => {
      renderGameDetailPage();
      expect(screen.getByText("Catan")).toBeInTheDocument();
    });

    it("renders game image when available", () => {
      renderGameDetailPage();
      const image = screen.getByAltText("Catan");
      expect(image).toHaveAttribute("src", "https://example.com/catan.jpg");
    });

    it("renders placeholder when no image", () => {
      const gameWithoutImage = { ...mockGame, imageUrl: null };
      renderGameDetailPage({ data: { game: gameWithoutImage }, loading: false, error: undefined });
      expect(screen.getByText("No Image")).toBeInTheDocument();
    });

    it("displays publisher information", () => {
      renderGameDetailPage();
      expect(screen.getByText(/Published by/)).toBeInTheDocument();
      expect(screen.getByText("Catan Studio")).toBeInTheDocument();
      expect(screen.getByText(/Germany/)).toBeInTheDocument();
    });

    it("displays publisher website as link when available", () => {
      renderGameDetailPage();
      const link = screen.getByRole("link", { name: "Catan Studio" });
      expect(link).toHaveAttribute("href", "https://catan.com");
    });

    it("displays average rating and review count", () => {
      renderGameDetailPage();
      expect(screen.getByText("4.5")).toBeInTheDocument();
      expect(screen.getByText("(2 reviews)")).toBeInTheDocument();
    });

    it("displays categories as badges", () => {
      renderGameDetailPage();
      expect(screen.getByText("Strategy")).toBeInTheDocument();
    });

    it("displays player count and playtime", () => {
      renderGameDetailPage();
      expect(screen.getByText("Players:")).toBeInTheDocument();
      expect(screen.getByText(/3-4/)).toBeInTheDocument();
      expect(screen.getByText("Playtime:")).toBeInTheDocument();
      expect(screen.getByText(/60.*minutes/)).toBeInTheDocument();
    });

    it("displays price and stock status", () => {
      renderGameDetailPage();
      expect(screen.getByText("$44.99")).toBeInTheDocument();
      expect(screen.getByText("In Stock (10)")).toBeInTheDocument();
    });

    it("shows out of stock badge when stock is 0", () => {
      const outOfStockGame = { ...mockGame, stock: 0 };
      renderGameDetailPage({ data: { game: outOfStockGame }, loading: false, error: undefined });
      expect(screen.getByText("Out of Stock")).toBeInTheDocument();
    });

    it("displays game description", () => {
      renderGameDetailPage();
      expect(screen.getByText("A great strategy game")).toBeInTheDocument();
    });
  });

  describe("Designers Section", () => {
    it("displays designers when available", () => {
      renderGameDetailPage();
      expect(screen.getByText("Designers")).toBeInTheDocument();
      expect(screen.getByText("Klaus Teuber")).toBeInTheDocument();
    });

    it("displays designer bio when available", () => {
      renderGameDetailPage();
      expect(screen.getByText("Game designer")).toBeInTheDocument();
    });

    it("links to designer website when available", () => {
      renderGameDetailPage();
      const link = screen.getByRole("link", { name: "Klaus Teuber" });
      expect(link).toHaveAttribute("href", "https://klaus.com");
    });
  });

  describe("Mechanics Section", () => {
    it("displays game mechanics as badges", () => {
      renderGameDetailPage();
      expect(screen.getByText("Game Mechanics")).toBeInTheDocument();
      expect(screen.getByText("Trading")).toBeInTheDocument();
    });
  });

  describe("Add to Cart", () => {
    it("shows add to cart button", () => {
      renderGameDetailPage();
      expect(screen.getByRole("button", { name: "Add to Cart" })).toBeInTheDocument();
    });

    it("calls addToCart when button is clicked", async () => {
      const user = userEvent.setup();
      renderGameDetailPage();

      const addButton = screen.getByRole("button", { name: "Add to Cart" });
      await user.click(addButton);

      const mockUseCart = vi.mocked(useCart);
      expect(mockUseCart().addToCart).toHaveBeenCalledWith("game-1", 1);
    });

    it("shows success message after adding to cart", async () => {
      const user = userEvent.setup();
      renderGameDetailPage();

      const addButton = screen.getByRole("button", { name: "Add to Cart" });
      await user.click(addButton);

      await waitFor(() => {
        expect(screen.getByText("Added to cart successfully!")).toBeInTheDocument();
      });
    });

    it("shows loading state while adding to cart", async () => {
      const user = userEvent.setup();
      const mockAddToCart = vi.fn().mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

      renderGameDetailPage(undefined, undefined, undefined, { addToCart: mockAddToCart });

      const addButton = screen.getByRole("button", { name: "Add to Cart" });
      await user.click(addButton);

      await waitFor(() => {
        expect(screen.getByRole("button", { name: "Adding..." })).toBeInTheDocument();
      });
    });

    it("redirects to login when not authenticated", async () => {
      const user = userEvent.setup();
      const navigate = vi.fn();

      renderGameDetailPage({ data: { game: mockGame }, loading: false, error: undefined }, null, "game-1", {}, navigate);

      const addButton = screen.getByRole("button", { name: "Add to Cart" });
      await user.click(addButton);

      expect(navigate).toHaveBeenCalledWith("/login");
    });

    it("disables button when out of stock", () => {
      const outOfStockGame = { ...mockGame, stock: 0 };
      renderGameDetailPage({ data: { game: outOfStockGame }, loading: false, error: undefined });

      const addButton = screen.getByRole("button", { name: "Add to Cart" });
      expect(addButton).toBeDisabled();
    });
  });

  describe("Reviews Section", () => {
    it("displays review count", () => {
      renderGameDetailPage();
      expect(screen.getByText("Reviews (2)")).toBeInTheDocument();
    });

    it("shows write review button for authenticated users", () => {
      renderGameDetailPage();
      expect(screen.getByRole("button", { name: "Write a Review" })).toBeInTheDocument();
    });

    it("shows login prompt for unauthenticated users", () => {
      renderGameDetailPage({ data: { game: mockGame }, loading: false, error: undefined }, null);
      expect(screen.getByText("Log in")).toBeInTheDocument();
      expect(screen.getByText("to write a review")).toBeInTheDocument();
    });

    it("displays existing reviews", () => {
      renderGameDetailPage();
      expect(screen.getByTestId("review-review-1")).toBeInTheDocument();
      expect(screen.getByTestId("review-review-2")).toBeInTheDocument();
    });

    it("shows edit/delete buttons for own reviews", () => {
      renderGameDetailPage();
      expect(screen.getByTestId("edit-review-1")).toBeInTheDocument();
      expect(screen.getByTestId("delete-review-1")).toBeInTheDocument();
    });

    it("hides edit/delete buttons for other users' reviews", () => {
      renderGameDetailPage();
      expect(screen.queryByTestId("edit-review-2")).not.toBeInTheDocument();
      expect(screen.queryByTestId("delete-review-2")).not.toBeInTheDocument();
    });

    it("shows empty state when no reviews", () => {
      const gameWithoutReviews = { ...mockGame, reviews: [] };
      renderGameDetailPage({ data: { game: gameWithoutReviews }, loading: false, error: undefined });
      expect(screen.getByText("No reviews yet. Be the first to review this game!")).toBeInTheDocument();
    });
  });

  describe("Review Form", () => {
    it("shows review form when write review button is clicked", async () => {
      const user = userEvent.setup();
      renderGameDetailPage();

      const writeButton = screen.getByRole("button", { name: "Write a Review" });
      await user.click(writeButton);

      expect(screen.getByTestId("review-form")).toBeInTheDocument();
      expect(screen.getByText("Write Your Review")).toBeInTheDocument();
    });

    it("hides review form when cancel is clicked", async () => {
      const user = userEvent.setup();
      renderGameDetailPage();

      const writeButton = screen.getByRole("button", { name: "Write a Review" });
      await user.click(writeButton);

      expect(screen.getByTestId("review-form")).toBeInTheDocument();

      const cancelButton = screen.getByRole("button", { name: "Cancel" });
      await user.click(cancelButton);

      expect(screen.queryByTestId("review-form")).not.toBeInTheDocument();
    });

    it("shows edit form when editing review", async () => {
      const user = userEvent.setup();
      renderGameDetailPage();

      const editButton = screen.getByTestId("edit-review-1");
      await user.click(editButton);

      expect(screen.getByTestId("review-form")).toBeInTheDocument();
      expect(screen.getByText("Edit Your Review")).toBeInTheDocument();
      expect(screen.getByTestId("initial-data")).toBeInTheDocument();
    });
  });
});