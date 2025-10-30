import { useParams, Link } from "react-router-dom";
import { Container, Row, Col, Card, Badge, ListGroup } from "react-bootstrap";
import { useQuery } from "@apollo/client/react";
import { GET_ORDER } from "@/apollo/queries/orders";
import { Loading } from "@/components/common/Loading";
import { useAuth } from "@/hooks/useAuth";

interface OrderData {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    shippingName: string;
    shippingAddress: string;
    shippingCity: string;
    shippingState: string;
    shippingZip: string;
    shippingCountry: string;
    items: Array<{
      id: string;
      quantity: number;
      priceAtTime: number;
      game: {
        id: string;
        name: string;
        imageUrl: string | null;
        publisher: {
          id: string;
          name: string;
        };
      };
    }>;
    createdAt: string;
    updatedAt: string;
  };
}

const getStatusVariant = (status: string) => {
  switch (status) {
    case "PENDING":
      return "warning";
    case "PROCESSING":
      return "info";
    case "SHIPPED":
      return "primary";
    case "DELIVERED":
      return "success";
    case "CANCELLED":
      return "danger";
    default:
      return "secondary";
  }
};

const formatStatus = (status: string) => {
  return status.charAt(0) + status.slice(1).toLowerCase();
};

export const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const { loading, error, data } = useQuery<OrderData>(GET_ORDER, {
    variables: { id },
    skip: !id || !user,
  });

  if (!user) {
    return (
      <Container>
        <div className="alert alert-warning" role="alert">
          Please <Link to="/login">log in</Link> to view order details.
        </div>
      </Container>
    );
  }

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <div className="alert alert-danger" role="alert">
          Error loading order: {error.message}
        </div>
      </Container>
    );
  }

  if (!data?.order) {
    return (
      <Container>
        <div className="alert alert-warning" role="alert">
          Order not found
        </div>
      </Container>
    );
  }

  const { order } = data;
  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <Container>
      <div className="mb-4">
        <Link to="/orders" className="text-decoration-none">
          &larr; Back to Orders
        </Link>
      </div>

      <Row className="mb-4">
        <Col>
          <h1>Order #{order.orderNumber}</h1>
        </Col>
        <Col className="text-end">
          <Badge bg={getStatusVariant(order.status)} className="fs-6 px-3 py-2">
            {formatStatus(order.status)}
          </Badge>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={8}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Order Items</h5>
            </Card.Header>
            <ListGroup variant="flush">
              {order.items.map((item) => (
                <ListGroup.Item key={item.id}>
                  <Row className="align-items-center">
                    <Col xs={3} md={2}>
                      <Link to={`/games/${item.game.id}`}>
                        {item.game.imageUrl ? (
                          <img
                            src={item.game.imageUrl}
                            alt={item.game.name}
                            className="img-fluid rounded"
                          />
                        ) : (
                          <div
                            className="bg-secondary rounded d-flex align-items-center justify-content-center text-white"
                            style={{ height: "80px" }}
                          >
                            No Image
                          </div>
                        )}
                      </Link>
                    </Col>
                    <Col xs={9} md={6}>
                      <Link
                        to={`/games/${item.game.id}`}
                        className="text-decoration-none"
                      >
                        <h6>{item.game.name}</h6>
                      </Link>
                      <p className="text-muted mb-0 small">
                        {item.game.publisher.name}
                      </p>
                      <p className="mb-0 small">
                        ${item.priceAtTime.toFixed(2)} × {item.quantity}
                      </p>
                    </Col>
                    <Col xs={12} md={4} className="text-md-end mt-2 mt-md-0">
                      <strong>${(item.priceAtTime * item.quantity).toFixed(2)}</strong>
                    </Col>
                  </Row>
                </ListGroup.Item>
              ))}
            </ListGroup>
            <Card.Body>
              <div className="d-flex justify-content-between">
                <strong>Total:</strong>
                <strong className="h5 mb-0">${order.totalAmount.toFixed(2)}</strong>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Order Summary</h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-2">
                <small className="text-muted">Order Number</small>
                <div>
                  <strong>{order.orderNumber}</strong>
                </div>
              </div>
              <div className="mb-2">
                <small className="text-muted">Order Date</small>
                <div>{new Date(order.createdAt).toLocaleDateString()}</div>
              </div>
              <div className="mb-2">
                <small className="text-muted">Status</small>
                <div>
                  <Badge bg={getStatusVariant(order.status)}>
                    {formatStatus(order.status)}
                  </Badge>
                </div>
              </div>
              <div className="mb-2">
                <small className="text-muted">Items</small>
                <div>{itemCount}</div>
              </div>
              <hr />
              <div className="mb-0">
                <small className="text-muted">Total Amount</small>
                <div>
                  <strong className="h5">${order.totalAmount.toFixed(2)}</strong>
                </div>
              </div>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <h5 className="mb-0">Shipping Address</h5>
            </Card.Header>
            <Card.Body>
              <p className="mb-1">
                <strong>{order.shippingName}</strong>
              </p>
              <p className="mb-1">{order.shippingAddress}</p>
              <p className="mb-1">
                {order.shippingCity}, {order.shippingState} {order.shippingZip}
              </p>
              <p className="mb-0">{order.shippingCountry}</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};
