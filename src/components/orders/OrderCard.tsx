import { Card, Badge, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";

interface OrderCardProps {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
    items: Array<{
      id: string;
      quantity: number;
      game: {
        id: string;
        name: string;
        imageUrl: string | null;
      };
    }>;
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

export const OrderCard = ({ order }: OrderCardProps) => {
  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <Card className="mb-3">
      <Card.Body>
        <Row className="align-items-center">
          <Col md={3}>
            <div className="mb-2">
              <strong>Order #{order.orderNumber}</strong>
            </div>
            <small className="text-muted">
              {new Date(order.createdAt).toLocaleDateString()}
            </small>
          </Col>

          <Col md={2}>
            <Badge bg={getStatusVariant(order.status)}>
              {formatStatus(order.status)}
            </Badge>
          </Col>

          <Col md={2}>
            <div>
              <small className="text-muted">Items</small>
              <div>{itemCount}</div>
            </div>
          </Col>

          <Col md={2}>
            <div>
              <small className="text-muted">Total</small>
              <div>
                <strong>${order.totalAmount.toFixed(2)}</strong>
              </div>
            </div>
          </Col>

          <Col md={3} className="text-end">
            <Link to={`/orders/${order.id}`} className="btn btn-outline-primary btn-sm">
              View Details
            </Link>
          </Col>
        </Row>

        <Row className="mt-3">
          <Col>
            <div className="d-flex gap-2">
              {order.items.slice(0, 5).map((item) => (
                <div key={item.id}>
                  {item.game.imageUrl ? (
                    <img
                      src={item.game.imageUrl}
                      alt={item.game.name}
                      className="rounded"
                      style={{ width: "50px", height: "50px", objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      className="bg-secondary rounded d-flex align-items-center justify-content-center text-white"
                      style={{ width: "50px", height: "50px" }}
                    >
                      <small>N/A</small>
                    </div>
                  )}
                </div>
              ))}
              {order.items.length > 5 && (
                <div
                  className="bg-light rounded d-flex align-items-center justify-content-center"
                  style={{ width: "50px", height: "50px" }}
                >
                  <small>+{order.items.length - 5}</small>
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};
