import { useState } from "react";
import { Container, Alert, Card, Row, Col, Button, Badge, Modal } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { GET_MY_REVIEWS, DELETE_REVIEW, UPDATE_REVIEW } from "@/apollo/queries/reviews";
import { Loading } from "@/components/common/Loading";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import { ReviewForm, type ReviewFormData } from "@/components/reviews/ReviewForm";
import { useAuth } from "@/hooks/useAuth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash, faStar } from "@fortawesome/free-solid-svg-icons";

interface Review {
  id: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
  game: {
    id: string;
    name: string;
    imageUrl: string | null;
  };
}

interface MyReviewsData {
  myReviews: Review[];
}

export const MyReviewsPage = () => {
  const { user } = useAuth();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<{ id: string; gameName: string } | null>(null);
  const [reviewToEdit, setReviewToEdit] = useState<Review | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const { loading, error, data, refetch } = useQuery<MyReviewsData>(GET_MY_REVIEWS, {
    skip: !user,
  });

  const [deleteReviewMutation] = useMutation(DELETE_REVIEW);
  const [updateReviewMutation, { loading: updating }] = useMutation(UPDATE_REVIEW);

  const handleDeleteClick = (reviewId: string, gameName: string) => {
    setReviewToDelete({ id: reviewId, gameName });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!reviewToDelete) return;

    try {
      setDeleteError(null);
      await deleteReviewMutation({
        variables: { id: reviewToDelete.id },
      });
      setShowDeleteModal(false);
      setReviewToDelete(null);
      refetch();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete review");
      setShowDeleteModal(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setReviewToDelete(null);
  };

  const handleEditClick = (review: Review) => {
    setReviewToEdit(review);
    setShowEditModal(true);
  };

  const handleUpdateReview = async (formData: ReviewFormData) => {
    if (!reviewToEdit) return;

    try {
      setUpdateError(null);
      await updateReviewMutation({
        variables: {
          id: reviewToEdit.id,
          input: {
            rating: formData.rating,
            title: formData.title || undefined,
            comment: formData.comment || undefined,
          },
        },
      });
      setShowEditModal(false);
      setReviewToEdit(null);
      refetch();
    } catch (err: any) {
      setUpdateError(err.message || "Failed to update review");
    }
  };

  const handleCancelEdit = () => {
    setShowEditModal(false);
    setReviewToEdit(null);
    setUpdateError(null);
  };

  if (!user) {
    return (
      <Container>
        <Alert variant="warning">
          Please <Link to="/login">log in</Link> to view your reviews.
        </Alert>
      </Container>
    );
  }

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <Alert variant="danger">Error loading reviews: {error.message}</Alert>
      </Container>
    );
  }

  const reviews = data?.myReviews || [];

  if (reviews.length === 0) {
    return (
      <Container>
        <h1 className="mb-4">My Reviews</h1>
        <Alert variant="info">
          You haven't written any reviews yet.{" "}
          <Link to="/games">Browse games</Link> to get started!
        </Alert>
      </Container>
    );
  }

  const renderStars = (rating: number) => {
    return (
      <>
        {[1, 2, 3, 4, 5].map((star) => (
          <FontAwesomeIcon
            key={star}
            icon={faStar}
            className={star <= rating ? "text-warning" : "text-muted"}
          />
        ))}
      </>
    );
  };

  return (
    <Container>
      <h1 className="mb-4">My Reviews</h1>
      <p className="text-muted mb-4">
        You have written {reviews.length} review{reviews.length !== 1 ? "s" : ""}
      </p>

      {deleteError && (
        <Alert variant="danger" dismissible onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      <Row>
        {reviews.map((review) => (
          <Col key={review.id} md={6} lg={4} className="mb-4">
            <Card className="h-100">
              <Link to={`/games/${review.game.id}`} className="text-decoration-none">
                {review.game.imageUrl ? (
                  <Card.Img
                    variant="top"
                    src={review.game.imageUrl}
                    alt={review.game.name}
                    style={{ height: "200px", objectFit: "cover" }}
                  />
                ) : (
                  <div
                    className="bg-secondary d-flex align-items-center justify-content-center text-white"
                    style={{ height: "200px" }}
                  >
                    No Image
                  </div>
                )}
              </Link>
              <Card.Body className="d-flex flex-column">
                <Link
                  to={`/games/${review.game.id}`}
                  className="text-decoration-none"
                >
                  <Card.Title>{review.game.name}</Card.Title>
                </Link>
                <div className="mb-2">{renderStars(review.rating)}</div>
                <Card.Subtitle className="mb-2 text-muted">
                  {review.title}
                </Card.Subtitle>
                <Card.Text className="flex-grow-1">
                  {review.comment.length > 150
                    ? `${review.comment.substring(0, 150)}...`
                    : review.comment}
                </Card.Text>
                <div className="text-muted small mb-3">
                  {new Date(review.updatedAt).toLocaleDateString()}
                  {review.updatedAt !== review.createdAt && (
                    <Badge bg="secondary" className="ms-2">
                      Edited
                    </Badge>
                  )}
                </div>
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => handleEditClick(review)}
                  >
                    <FontAwesomeIcon icon={faEdit} className="me-2" />
                    Edit
                  </Button>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleDeleteClick(review.id, review.game.name)}
                  >
                    <FontAwesomeIcon icon={faTrash} className="me-2" />
                    Delete
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <ConfirmModal
        show={showDeleteModal}
        title="Delete Review"
        message={`Are you sure you want to delete your review for "${reviewToDelete?.gameName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

      <Modal show={showEditModal} onHide={handleCancelEdit} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {reviewToEdit && (
            <>
              <div className="mb-3">
                <strong>Game:</strong> {reviewToEdit.game.name}
              </div>
              <ReviewForm
                onSubmit={handleUpdateReview}
                loading={updating}
                error={updateError || undefined}
                initialData={{
                  rating: reviewToEdit.rating,
                  title: reviewToEdit.title,
                  comment: reviewToEdit.comment,
                }}
              />
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelEdit} disabled={updating}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};
