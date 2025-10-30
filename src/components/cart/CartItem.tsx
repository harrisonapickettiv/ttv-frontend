import { useState } from "react";
import { Card, Row, Col, Button, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import type { CartItem as CartItemType } from "@/context/CartContext";

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  onRemove: (cartItemId: string) => Promise<void>;
}

export const CartItem = ({ item, onUpdateQuantity, onRemove }: CartItemProps) => {
  const [quantity, setQuantity] = useState(item.quantity);
  const [updating, setUpdating] = useState(false);

  const handleQuantityChange = async (newQuantity: number) => {
    if (isNaN(newQuantity) || newQuantity < 1 || newQuantity > item.game.stock) return;

    setQuantity(newQuantity);
    setUpdating(true);
    try {
      await onUpdateQuantity(item.id, newQuantity);
    } finally {
      setUpdating(false);
    }
  };

  const handleRemove = async () => {
    setUpdating(true);
    try {
      await onRemove(item.id);
    } finally {
      setUpdating(false);
    }
  };

  const subtotal = item.game.price * quantity;

  return (
    <Card className="mb-3">
      <Card.Body>
        <Row className="align-items-center">
          <Col xs={12} md={2}>
            {item.game.imageUrl ? (
              <Link to={`/games/${item.game.id}`}>
                <img
                  src={item.game.imageUrl}
                  alt={item.game.name}
                  className="img-fluid rounded"
                  style={{ maxHeight: "100px" }}
                />
              </Link>
            ) : (
              <div
                className="bg-secondary d-flex align-items-center justify-content-center text-white rounded"
                style={{ height: "100px" }}
              >
                No Image
              </div>
            )}
          </Col>

          <Col xs={12} md={4}>
            <Link
              to={`/games/${item.game.id}`}
              className="text-decoration-none"
            >
              <h5>{item.game.name}</h5>
            </Link>
            <p className="text-muted mb-0">{item.game.publisher.name}</p>
            <p className="mb-0">
              <strong>${item.game.price.toFixed(2)}</strong>
            </p>
          </Col>

          <Col xs={6} md={2}>
            <Form.Group>
              <Form.Label className="small text-muted">Quantity</Form.Label>
              <Form.Control
                type="number"
                min={1}
                max={item.game.stock}
                value={quantity}
                onChange={(e) => handleQuantityChange(parseInt(e.target.value))}
                disabled={updating}
                size="sm"
              />
            </Form.Group>
            {item.game.stock < 10 && (
              <small className="text-warning">
                Only {item.game.stock} left
              </small>
            )}
          </Col>

          <Col xs={4} md={2} className="text-end">
            <strong>${subtotal.toFixed(2)}</strong>
          </Col>

          <Col xs={2} md={2} className="text-end">
            <Button
              variant="outline-danger"
              size="sm"
              onClick={handleRemove}
              disabled={updating}
            >
              <FontAwesomeIcon icon={faTrash} />
            </Button>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};
