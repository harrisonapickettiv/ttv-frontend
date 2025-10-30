import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Form, Button, Alert, Card, Row, Col } from "react-bootstrap";
import { GET_USER, UPDATE_USER } from "@/apollo/queries/users";
import { Loading } from "@/components/common/Loading";

interface UserFormData {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  password: string;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

interface UserData {
  user: User;
}

export const UserForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<UserFormData>({
    email: "",
    firstName: "",
    lastName: "",
    role: "CUSTOMER",
    password: "",
  });

  const { data: userData, loading: userLoading } = useQuery<UserData>(GET_USER, {
    variables: { id },
  });

  const [updateUser, { loading: updating, error: updateError }] = useMutation(UPDATE_USER);

  useEffect(() => {
    if (userData?.user) {
      const user = userData.user;
      setFormData({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        password: "",
      });
    }
  }, [userData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const input: {
      email: string;
      firstName: string;
      lastName: string;
      role: string;
      password?: string;
    } = {
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: formData.role,
    };

    // Only include password if it's been set
    if (formData.password) {
      input.password = formData.password;
    }

    try {
      await updateUser({ variables: { id, input } });
      navigate("/admin/users");
    } catch (err) {
      console.error("Error updating user:", err);
    }
  };

  if (userLoading) return <Loading />;

  const loading = updating;
  const error = updateError;

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <Card>
            <Card.Body>
              <Card.Title className="mb-4">
                <h2>Edit User</h2>
              </Card.Title>

              {error && (
                <Alert variant="danger">
                  Error updating user: {error.message}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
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
                  <Form.Label>Role</Form.Label>
                  <Form.Select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    required
                  >
                    <option value="CUSTOMER">Customer</option>
                    <option value="ADMIN">Admin</option>
                  </Form.Select>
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
                    Only fill this in if you want to change the user's password
                  </Form.Text>
                </Form.Group>

                <div className="d-flex gap-2">
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => navigate("/admin/users")}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};