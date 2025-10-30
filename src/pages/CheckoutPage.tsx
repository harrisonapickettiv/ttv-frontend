import { useState } from "react";
import { Container, Row, Col, Card, ListGroup, Alert } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import { useMutation } from "@apollo/client/react";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import type { ShippingInfo } from "@/components/checkout/CheckoutForm";
import { CREATE_ORDER } from "@/apollo/queries/orders";
import { GET_MY_CART } from "@/apollo/queries/cart";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { Loading } from "@/components/common/Loading";

interface CreateOrderData {
  createOrder: {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
  };
}

interface CreateOrderVariables {
  input: ShippingInfo;
}

export const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, loading: cartLoading, totalPrice } = useCart();
  const navigate = useNavigate();
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const [createOrderMutation, { loading: orderLoading, error: orderError }] =
    useMutation<CreateOrderData, CreateOrderVariables>(CREATE_ORDER);

  if (!user) {
    return (
      <Container>
        <Alert variant="warning">
          Please <Link to="/login">log in</Link> to checkout.
        </Alert>
      </Container>
    );
  }

  if (cartLoading) return <Loading />;

  if (!cart || cart.items.length === 0) {
    return (
      <Container>
        <Alert variant="info">
          Your cart is empty. <Link to="/games">Browse games</Link> to get started!
        </Alert>
      </Container>
    );
  }

  const handleCheckout = async (shippingInfo: ShippingInfo) => {
    try {
      const { data } = await createOrderMutation({
        variables: {
          input: shippingInfo,
        },
        refetchQueries: [{ query: GET_MY_CART }],
      });

      if (data?.createOrder) {
        setOrderNumber(data.createOrder.orderNumber);
        setOrderComplete(true);
      }
    } catch (error) {
      console.error("Error creating order:", error);
    }
  };

  if (orderComplete && orderNumber) {
    return (
      <Container>
        <Row className="justify-content-center">
          <Col md={8}>
            <Card className="text-center">
              <Card.Body className="p-5">
                <div className="mb-4">
                  <div
                    className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: "80px", height: "80px" }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="48"
                      height="48"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                    >
                      <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z" />
                    </svg>
                  </div>
                </div>

                <h2 className="mb-3">Order Confirmed!</h2>
                <p className="lead mb-4">
                  Your order has been successfully placed.
                </p>

                <Card className="mb-4">
                  <Card.Body>
                    <h5>Order Number</h5>
                    <h3 className="text-primary">{orderNumber}</h3>
                  </Card.Body>
                </Card>

                <p className="text-muted mb-4">
                  A confirmation email has been sent to your email address.
                  <br />
                  You can track your order status in your orders page.
                </p>

                <div className="d-grid gap-2">
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={() => navigate("/orders")}
                  >
                    View My Orders
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/games")}
                  >
                    Continue Shopping
                  </button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="mb-4">Checkout</h1>

      <Row>
        <Col lg={7}>
          <Card className="mb-4">
            <Card.Body>
              <CheckoutForm
                onSubmit={handleCheckout}
                loading={orderLoading}
                error={orderError?.message}
              />
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Order Summary</h5>
            </Card.Header>
            <ListGroup variant="flush">
              {cart.items.map((item) => (
                <ListGroup.Item key={item.id}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="d-flex">
                      {item.game.imageUrl && (
                        <img
                          src={item.game.imageUrl}
                          alt={item.game.name}
                          className="me-3 rounded"
                          style={{ width: "60px", height: "60px", objectFit: "cover" }}
                        />
                      )}
                      <div>
                        <h6 className="mb-0">{item.game.name}</h6>
                        <small className="text-muted">
                          {item.game.publisher.name}
                        </small>
                        <div className="mt-1">
                          <small>Qty: {item.quantity}</small>
                        </div>
                      </div>
                    </div>
                    <div className="text-end">
                      <strong>${(item.game.price * item.quantity).toFixed(2)}</strong>
                    </div>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal:</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping:</span>
                <span>FREE</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Tax:</span>
                <span>Calculated at checkout</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between">
                <strong>Total:</strong>
                <strong className="h5 mb-0">${totalPrice.toFixed(2)}</strong>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};
