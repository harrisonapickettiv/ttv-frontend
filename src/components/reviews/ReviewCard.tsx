import { Card, Button } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar, faPenToSquare, faTrash } from "@fortawesome/free-solid-svg-icons";

interface ReviewCardProps {
  review: {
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
  currentUserId?: string;
  onEdit?: (reviewId: string) => void;
  onDelete?: (reviewId: string) => void;
}

export const ReviewCard = ({
  review,
  currentUserId,
  onEdit,
  onDelete,
}: ReviewCardProps) => {
  const isOwnReview = currentUserId === review.user.id;

  return (
    <Card className="mb-3">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <strong>
              {review.user.firstName} {review.user.lastName}
            </strong>
            {review.title && <h5 className="mb-1 mt-2">{review.title}</h5>}
          </div>
          <div className="d-flex align-items-center gap-3">
            <div>
              <FontAwesomeIcon icon={faStar} className="text-warning me-1" />
              <strong>{review.rating}/5</strong>
            </div>
            {isOwnReview && onEdit && onDelete && (
              <div className="d-flex gap-2">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => onEdit(review.id)}
                >
                  <FontAwesomeIcon icon={faPenToSquare} />
                </Button>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={() => onDelete(review.id)}
                >
                  <FontAwesomeIcon icon={faTrash} />
                </Button>
              </div>
            )}
          </div>
        </div>

        {review.comment && <Card.Text>{review.comment}</Card.Text>}

        <small className="text-muted">
          {new Date(review.createdAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </small>
      </Card.Body>
    </Card>
  );
};
