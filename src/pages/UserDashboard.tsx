import { useState } from "react";
import type { FormEvent } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Row, Col, Card, Button, Alert, Modal, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingBag,
  faStar,
  faUser,
  faBoxOpen,
  faEdit,
} from "@fortawesome/free-solid-svg-icons";
import { GET_MY_ORDERS } from "@/apollo/queries/orders";
import { GET_MY_REVIEWS } from "@/apollo/queries/reviews";
import { UPDATE_PROFILE, GET_ME } from "@/apollo/queries/auth";
import { Loading } from "@/components/common/Loading";
import { useAuth } from "@/hooks/useAuth";

interface OrdersData {
  myOrders: Array<{ id: string }>;
}

interface ReviewsData {
  myReviews: Array<{ id: string }>;
}

interface UpdateProfileData {
  updateUser: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

export const UserDashboard = () => {
  const { user, setUser } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  const { data: ordersData, loading: ordersLoading } = useQuery<OrdersData>(GET_MY_ORDERS, {
    skip: !user,
  });

  const { data: reviewsData, loading: reviewsLoading } = useQuery<ReviewsData>(GET_MY_REVIEWS, {
    skip: !user,
  });

  const [updateProfile, { loading: updating }] = useMutation<UpdateProfileData>(UPDATE_PROFILE, {
    refetchQueries: [{ query: GET_ME }],
  });

  const handleEditClick = () => {
    if (user) {
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        password: "",
      });
    }
    setUpdateError(null);
    setUpdateSuccess(false);
    setShowEditModal(true);
  };

  const handleCloseModal = () => {
    setShowEditModal(false);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setUpdateError(null);
    setUpdateSuccess(false);

    const input: {
      email: string;
      firstName: string;
      lastName: string;
      password?: string;
    } = {
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
    };

    // Only include password if it's been set
    if (formData.password) {
      input.password = formData.password;
    }

    try {
      const result = await updateProfile({
        variables: { id: user.id, input },
      });

      if (result.data?.updateUser) {
        // Update the local user context
        setUser(result.data.updateUser);
        setUpdateSuccess(true);
        setTimeout(() => {
          handleCloseModal();
        }, 1500);
      }
    } catch (err: any) {
      setUpdateError(err.message || "Failed to update profile");
    }
  };

  if (!user) {
    return (
      <Container>
        <Alert variant="warning">
          Please <Link to="/login">log in</Link> to view your dashboard.
        </Alert>
      </Container>
    );
  }

  if (ordersLoading || reviewsLoading) {
    return <Loading />;
  }

  const stats = [
    {
      title: "Orders",
      count: ordersData?.myOrders.length || 0,
      icon: faShoppingBag,
      color: "primary",
      link: "/orders",
      description: "View your order history",
    },
    {
      title: "Reviews",
      count: reviewsData?.myReviews.length || 0,
      icon: faStar,
      color: "warning",
      link: "/my-reviews",
      description: "Manage your game reviews",
    },
  ];

  return (
    <Container>
      <div className="mb-4">
        <h1>My Dashboard</h1>
        <p className="text-muted">
          Welcome back, {user.firstName} {user.lastName}!
        </p>
      </div>

      <Row className="mb-4">
        {stats.map((stat) => (
          <Col key={stat.title} md={6} className="mb-3">
            <Card className="h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <Card.Subtitle className="text-muted mb-2">
                      {stat.title}
                    </Card.Subtitle>
                    <h2 className="mb-0">{stat.count}</h2>
                    <p className="text-muted small mb-0 mt-2">{stat.description}</p>
                  </div>
                  <div
                    className={`bg-${stat.color} text-white rounded p-3`}
                    style={{ fontSize: "1.5rem" }}
                  >
                    <FontAwesomeIcon icon={stat.icon} />
                  </div>
                </div>
                <Link to={stat.link} style={{ textDecoration: "none" }}>
                  <Button variant={`outline-${stat.color}`} size="sm" className="w-100">
                    View {stat.title}
                  </Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row>
        <Col lg={6}>
          <Card>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Card.Title className="mb-0">
                  <FontAwesomeIcon icon={faUser} className="me-2" />
                  Account Information
                </Card.Title>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={handleEditClick}
                >
                  <FontAwesomeIcon icon={faEdit} className="me-2" />
                  Edit
                </Button>
              </div>
              <div className="mb-2">
                <small className="text-muted">Name</small>
                <div>
                  {user.firstName} {user.lastName}
                </div>
              </div>
              <div className="mb-2">
                <small className="text-muted">Email</small>
                <div>{user.email}</div>
              </div>
              <div className="mb-2">
                <small className="text-muted">Role</small>
                <div className="text-capitalize">{user.role.toLowerCase()}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card>
            <Card.Body>
              <Card.Title className="mb-3">
                <FontAwesomeIcon icon={faBoxOpen} className="me-2" />
                Quick Actions
              </Card.Title>
              <div className="d-grid gap-2">
                <Link to="/games" style={{ textDecoration: "none" }}>
                  <Button variant="primary" className="w-100">
                    Browse Games
                  </Button>
                </Link>
                <Link to="/orders" style={{ textDecoration: "none" }}>
                  <Button variant="outline-primary" className="w-100">
                    View Order History
                  </Button>
                </Link>
                <Link to="/my-reviews" style={{ textDecoration: "none" }}>
                  <Button variant="outline-warning" className="w-100">
                    Manage Reviews
                  </Button>
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Edit Profile Modal */}
      <Modal show={showEditModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Profile</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {updateError && (
              <Alert variant="danger" dismissible onClose={() => setUpdateError(null)}>
                {updateError}
              </Alert>
            )}
            {updateSuccess && (
              <Alert variant="success">
                Profile updated successfully!
              </Alert>
            )}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder="Leave blank to keep current password"
              />
              <Form.Text className="text-muted">
                Only fill this in if you want to change your password
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal} disabled={updating}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={updating}>
              {updating ? "Saving..." : "Save Changes"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};
