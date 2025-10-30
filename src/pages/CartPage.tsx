import { Container, Row, Col, Card, Button, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { CartItem } from "@/components/cart/CartItem";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { Loading } from "@/components/common/Loading";

export const CartPage = () => {
  const { user } = useAuth();
  const { cart, loading, itemCount, totalPrice, updateCartItem, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Container>
        <Alert variant="warning">
          Please <Link to="/login">log in</Link> to view your cart.
        </Alert>
      </Container>
    );
  }

  if (loading) return <Loading />;

  if (!cart || cart.items.length === 0) {
    return (
      <Container>
        <h1 className="mb-4">Shopping Cart</h1>
        <Alert variant="info">
          Your cart is empty. <Link to="/games">Browse games</Link> to get started!
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="mb-4">Shopping Cart</h1>

      <Row>
        <Col lg={8}>
          {cart.items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateCartItem}
              onRemove={removeFromCart}
            />
          ))}
        </Col>

        <Col lg={4}>
          <Card>
            <Card.Body>
              <Card.Title>Order Summary</Card.Title>

              <div className="d-flex justify-content-between mb-2">
                <span>Items ({itemCount}):</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span>Shipping:</span>
                <span>TBD</span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span>Tax:</span>
                <span>TBD</span>
              </div>

              <hr />

              <div className="d-flex justify-content-between mb-3">
                <strong>Total:</strong>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-100"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
              </Button>

              <Button
                variant="outline-secondary"
                className="w-100 mt-2"
                onClick={() => navigate("/games")}
              >
                Continue Shopping
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};
