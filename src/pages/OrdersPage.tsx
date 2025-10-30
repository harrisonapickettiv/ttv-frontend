import { Container, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { GET_MY_ORDERS } from "@/apollo/queries/orders";
import { OrderCard } from "@/components/orders/OrderCard";
import { Loading } from "@/components/common/Loading";
import { useAuth } from "@/hooks/useAuth";

interface OrdersData {
  myOrders: Array<{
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
  }>;
}

export const OrdersPage = () => {
  const { user } = useAuth();
  const { loading, error, data } = useQuery<OrdersData>(GET_MY_ORDERS, {
    skip: !user,
  });

  if (!user) {
    return (
      <Container>
        <Alert variant="warning">
          Please <Link to="/login">log in</Link> to view your orders.
        </Alert>
      </Container>
    );
  }

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <div className="alert alert-danger" role="alert">
          Error loading orders: {error.message}
        </div>
      </Container>
    );
  }

  const orders = data?.myOrders || [];

  if (orders.length === 0) {
    return (
      <Container>
        <h1 className="mb-4">My Orders</h1>
        <Alert variant="info">
          You haven't placed any orders yet.{" "}
          <Link to="/games">Browse games</Link> to get started!
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="mb-4">My Orders</h1>
      <p className="text-muted mb-4">
        You have {orders.length} order{orders.length !== 1 ? "s" : ""}
      </p>

      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </Container>
  );
};
