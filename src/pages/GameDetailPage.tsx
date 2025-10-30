import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Container, Row, Col, Card, Badge, Button, Alert } from "react-bootstrap";
import { useQuery, useMutation } from "@apollo/client/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUsers, faClock, faStar, faShoppingCart } from "@fortawesome/free-solid-svg-icons";
import { GET_GAME } from "@/apollo/queries/games";
import { CREATE_REVIEW, UPDATE_REVIEW, DELETE_REVIEW } from "@/apollo/queries/reviews";
import { Loading } from "@/components/common/Loading";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import type { ReviewFormData } from "@/components/reviews/ReviewForm";
import { ReviewCard } from "@/components/reviews/ReviewCard";

interface GameData {
  game: {
    id: string;
    name: string;
    description: string | null;
    minPlayers: number;
    maxPlayers: number;
    playtime: number;
    price: number;
    stock: number;
    imageUrl: string | null;
    averageRating: number | null;
    reviewCount: number;
    publisher: {
      id: string;
      name: string;
      country: string | null;
      website: string | null;
    };
    categories: Array<{
      id: string;
      name: string;
      slug: string;
      description: string | null;
    }>;
    mechanics: Array<{
      id: string;
      name: string;
      slug: string;
      description: string | null;
    }>;
    designers: Array<{
      id: string;
      name: string;
      bio: string | null;
      website: string | null;
    }>;
    reviews: Array<{
      id: string;
      rating: number;
      title: string | null;
      comment: string | null;
      createdAt: string;
      user: {
        id: string;
        firstName: string;
        lastName: string;
      };
    }>;
    createdAt: string;
    updatedAt: string;
  };
}

interface CreateReviewData {
  createReview: {
    id: string;
    rating: number;
    title: string | null;
    comment: string | null;
    createdAt: string;
    user: {
      id: string;
      firstName: string;
      lastName: string;
    };
  };
}

interface CreateReviewVariables {
  input: {
    gameId: string;
    rating: number;
    title?: string;
    comment?: string;
  };
}

interface UpdateReviewData {
  updateReview: {
    id: string;
    rating: number;
    title: string | null;
    comment: string | null;
    updatedAt: string;
  };
}

interface UpdateReviewVariables {
  id: string;
  input: {
    rating: number;
    title?: string;
    comment?: string;
  };
}

interface DeleteReviewVariables {
  id: string;
}

export const GameDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);

  const { loading, error, data, refetch } = useQuery<GameData>(GET_GAME, {
    variables: { id },
    skip: !id,
  });

  const [createReviewMutation, { loading: reviewLoading, error: reviewError }] =
    useMutation<CreateReviewData, CreateReviewVariables>(CREATE_REVIEW);

  const [updateReviewMutation, { loading: updateLoading, error: updateError }] =
    useMutation<UpdateReviewData, UpdateReviewVariables>(UPDATE_REVIEW);

  const [deleteReviewMutation] = useMutation<boolean, DeleteReviewVariables>(DELETE_REVIEW);

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!id) return;

    setAdding(true);
    try {
      await addToCart(id, 1);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Error adding to cart:", error);
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (reviewData: ReviewFormData) => {
    if (!user || !id) {
      navigate("/login");
      return;
    }

    try {
      if (editingReviewId) {
        // Update existing review
        await updateReviewMutation({
          variables: {
            id: editingReviewId,
            input: {
              rating: reviewData.rating,
              title: reviewData.title || undefined,
              comment: reviewData.comment || undefined,
            },
          },
        });
        setEditingReviewId(null);
      } else {
        // Create new review
        await createReviewMutation({
          variables: {
            input: {
              gameId: id,
              rating: reviewData.rating,
              title: reviewData.title || undefined,
              comment: reviewData.comment || undefined,
            },
          },
        });
      }
      setShowReviewForm(false);
      refetch();
    } catch (error) {
      console.error("Error submitting review:", error);
    }
  };

  const handleEditReview = (reviewId: string) => {
    setEditingReviewId(reviewId);
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      await deleteReviewMutation({
        variables: { id: reviewId },
      });
      refetch();
    } catch (error) {
      console.error("Error deleting review:", error);
    }
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <div className="alert alert-danger" role="alert">
          Error loading game: {error.message}
        </div>
      </Container>
    );
  }

  if (!data?.game) {
    return (
      <Container>
        <div className="alert alert-warning" role="alert">
          Game not found
        </div>
      </Container>
    );
  }

  const { game } = data;

  // Find the review being edited (if any)
  const editingReview = editingReviewId
    ? game.reviews.find((r) => r.id === editingReviewId)
    : undefined;

  return (
    <Container>
      <Row className="mb-4">
        <Col md={4}>
          {game.imageUrl ? (
            <img
              src={game.imageUrl}
              alt={game.name}
              className="img-fluid rounded"
            />
          ) : (
            <div
              className="bg-secondary d-flex align-items-center justify-content-center text-white rounded"
              style={{ height: "400px" }}
            >
              No Image
            </div>
          )}
        </Col>

        <Col md={8}>
          <h1>{game.name}</h1>

          <p className="text-muted">
            Published by{" "}
            <strong>
              {game.publisher.website ? (
                <a href={game.publisher.website} target="_blank" rel="noopener noreferrer">
                  {game.publisher.name}
                </a>
              ) : (
                game.publisher.name
              )}
            </strong>
            {game.publisher.country && ` (${game.publisher.country})`}
          </p>

          {game.averageRating !== null && (
            <div className="mb-3">
              <FontAwesomeIcon icon={faStar} className="text-warning me-2" />
              <strong className="h4">{game.averageRating.toFixed(1)}</strong>
              <span className="text-muted ms-2">({game.reviewCount} reviews)</span>
            </div>
          )}

          <div className="mb-3">
            {game.categories.map((category) => (
              <Badge key={category.id} bg="primary" className="me-2">
                {category.name}
              </Badge>
            ))}
          </div>

          <div className="mb-3">
            <FontAwesomeIcon icon={faUsers} className="me-2" />
            <strong>Players:</strong>{" "}
            {game.minPlayers === game.maxPlayers
              ? game.minPlayers
              : `${game.minPlayers}-${game.maxPlayers}`}
            <span className="mx-3">|</span>
            <FontAwesomeIcon icon={faClock} className="me-2" />
            <strong>Playtime:</strong> {game.playtime} minutes
          </div>

          <div className="mb-4">
            <h2 className="mb-0">${game.price.toFixed(2)}</h2>
            {game.stock > 0 ? (
              <Badge bg="success">In Stock ({game.stock})</Badge>
            ) : (
              <Badge bg="danger">Out of Stock</Badge>
            )}
          </div>

          {showSuccess && (
            <Alert variant="success" className="mb-3">
              Added to cart successfully!
            </Alert>
          )}

          <Button
            variant="primary"
            size="lg"
            disabled={game.stock === 0 || adding}
            className="mb-3"
            onClick={handleAddToCart}
          >
            <FontAwesomeIcon icon={faShoppingCart} className="me-2" />
            {adding ? "Adding..." : "Add to Cart"}
          </Button>

          <Card className="mt-4">
            <Card.Body>
              <Card.Title>Description</Card.Title>
              <Card.Text>{game.description || "No description available."}</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {game.designers.length > 0 && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Body>
                <Card.Title>Designers</Card.Title>
                {game.designers.map((designer) => (
                  <div key={designer.id} className="mb-2">
                    <strong>
                      {designer.website ? (
                        <a href={designer.website} target="_blank" rel="noopener noreferrer">
                          {designer.name}
                        </a>
                      ) : (
                        designer.name
                      )}
                    </strong>
                    {designer.bio && <p className="text-muted mb-0">{designer.bio}</p>}
                  </div>
                ))}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {game.mechanics.length > 0 && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Body>
                <Card.Title>Game Mechanics</Card.Title>
                <div>
                  {game.mechanics.map((mechanic) => (
                    <Badge key={mechanic.id} bg="secondary" className="me-2 mb-2">
                      {mechanic.name}
                    </Badge>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="mb-0">Reviews ({game.reviews.length})</h3>
            {user && !showReviewForm && (
              <Button
                variant="primary"
                onClick={() => setShowReviewForm(true)}
              >
                Write a Review
              </Button>
            )}
          </div>

          {!user && (
            <Alert variant="info" className="mb-3">
              <Link to="/login">Log in</Link> to write a review
            </Alert>
          )}

          {showReviewForm && (
            <Card className="mb-4">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="mb-0">
                    {editingReviewId ? "Edit Your Review" : "Write Your Review"}
                  </h5>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => {
                      setShowReviewForm(false);
                      setEditingReviewId(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
                <ReviewForm
                  onSubmit={handleReviewSubmit}
                  loading={editingReviewId ? updateLoading : reviewLoading}
                  error={editingReviewId ? updateError?.message : reviewError?.message}
                  initialData={
                    editingReview
                      ? {
                          rating: editingReview.rating,
                          title: editingReview.title || "",
                          comment: editingReview.comment || "",
                        }
                      : undefined
                  }
                />
              </Card.Body>
            </Card>
          )}

          {game.reviews.length === 0 ? (
            <Alert variant="info">
              No reviews yet. Be the first to review this game!
            </Alert>
          ) : (
            game.reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                currentUserId={user?.id}
                onEdit={handleEditReview}
                onDelete={handleDeleteReview}
              />
            ))
          )}
        </Col>
      </Row>
    </Container>
  );
};
