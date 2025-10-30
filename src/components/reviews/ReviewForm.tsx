import { useState } from "react";
import type { FormEvent } from "react";
import { Form, Button, Alert } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar as solidStar } from "@fortawesome/free-solid-svg-icons";
import { faStar as regularStar } from "@fortawesome/free-regular-svg-icons";

export interface ReviewFormData {
  rating: number;
  title: string;
  comment: string;
}

interface ReviewFormProps {
  onSubmit: (data: ReviewFormData) => Promise<void>;
  loading?: boolean;
  error?: string;
  initialData?: ReviewFormData;
}

export const ReviewForm = ({
  onSubmit,
  loading,
  error,
  initialData,
}: ReviewFormProps) => {
  const [rating, setRating] = useState(initialData?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState(initialData?.title || "");
  const [comment, setComment] = useState(initialData?.comment || "");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      return;
    }
    await onSubmit({ rating, title, comment });
  };

  const StarRating = () => {
    return (
      <div className="mb-3">
        <Form.Label>Rating *</Form.Label>
        <div className="d-flex gap-1" style={{ fontSize: "2rem" }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className="btn btn-link p-0 text-warning"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              style={{ textDecoration: "none" }}
            >
              <FontAwesomeIcon
                icon={star <= (hoverRating || rating) ? solidStar : regularStar}
              />
            </button>
          ))}
        </div>
        {rating > 0 && (
          <small className="text-muted">
            {rating} out of 5 stars
          </small>
        )}
      </div>
    );
  };

  return (
    <Form onSubmit={handleSubmit}>
      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      <StarRating />

      <Form.Group className="mb-3" controlId="reviewTitle">
        <Form.Label>Review Title (Optional)</Form.Label>
        <Form.Control
          type="text"
          placeholder="Sum up your review in one line"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={loading}
          maxLength={100}
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="reviewComment">
        <Form.Label>Review (Optional)</Form.Label>
        <Form.Control
          as="textarea"
          rows={5}
          placeholder="Share your thoughts about this game..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={loading}
          maxLength={1000}
        />
        <Form.Text className="text-muted">
          {comment.length}/1000 characters
        </Form.Text>
      </Form.Group>

      <Button
        variant="primary"
        type="submit"
        disabled={loading || rating === 0}
      >
        {loading ? "Submitting..." : initialData ? "Update Review" : "Submit Review"}
      </Button>
    </Form>
  );
};
