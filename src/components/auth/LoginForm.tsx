import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation } from "@apollo/client/react";
import { Form, Button, Alert, Row, Col } from "react-bootstrap";
import { LOGIN } from "@/apollo/queries/auth";
import { useAuth } from "@/hooks/useAuth";
import { DEMO_ACCOUNTS, type DemoAccountType } from "@/config/demoAccounts";

interface LoginData {
  login: {
    token: string;
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      role: string;
    };
  };
}

interface LoginVariables {
  input: {
    email: string;
    password: string;
  };
}

export const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login: setAuthToken } = useAuth();

  const [loginMutation, { loading, error }] = useMutation<
    LoginData,
    LoginVariables
  >(LOGIN);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      const { data } = await loginMutation({
        variables: {
          input: { email, password }
        },
      });

      if (data?.login.token) {
        setAuthToken(data.login.token);
        // Token is saved to localStorage and user will be fetched by AuthProvider
        // Redirect will happen via navigation after successful login
      }
    } catch (err) {
      // Error is handled by Apollo and displayed via error state
      console.error("Login error:", err);
    }
  };

  const handleDemoLogin = async (accountType: DemoAccountType) => {
    const demoAccount = DEMO_ACCOUNTS[accountType];

    try {
      const { data } = await loginMutation({
        variables: {
          input: {
            email: demoAccount.email,
            password: demoAccount.password
          }
        },
      });

      if (data?.login.token) {
        setAuthToken(data.login.token);
      }
    } catch (err) {
      console.error("Demo login error:", err);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {error && (
        <Alert variant="danger">
          {error.message || "Failed to login. Please check your credentials."}
        </Alert>
      )}

      <Form.Group className="mb-3" controlId="email">
        <Form.Label>Email</Form.Label>
        <Form.Control
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="password">
        <Form.Label>Password</Form.Label>
        <Form.Control
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
        />
      </Form.Group>

      <Button variant="primary" type="submit" disabled={loading} className="w-100">
        {loading ? "Logging in..." : "Login"}
      </Button>

      <div className="mt-4">
        <hr />
        <p className="text-center text-muted mb-3">Or try a demo account</p>
        <Row className="g-2">
          <Col xs={12} md={6}>
            <Button
              variant="outline-secondary"
              onClick={() => handleDemoLogin("customer")}
              disabled={loading}
              className="w-100"
            >
              Demo Customer
            </Button>
          </Col>
          <Col xs={12} md={6}>
            <Button
              variant="outline-primary"
              onClick={() => handleDemoLogin("admin")}
              disabled={loading}
              className="w-100"
            >
              Demo Admin
            </Button>
          </Col>
        </Row>
      </div>
    </Form>
  );
};
