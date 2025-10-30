import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation } from "@apollo/client/react";
import { Form, Button, Alert } from "react-bootstrap";
import { REGISTER } from "@/apollo/queries/auth";
import { useAuth } from "@/hooks/useAuth";

interface RegisterData {
  register: {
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

interface RegisterVariables {
  input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  };
}

export const RegisterForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [validationError, setValidationError] = useState("");
  const { login: setAuthToken } = useAuth();

  const [registerMutation, { loading, error }] = useMutation<
    RegisterData,
    RegisterVariables
  >(REGISTER);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError("");

    // Validate password match
    if (password !== confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    // Validate password length
    if (password.length < 6) {
      setValidationError("Password must be at least 6 characters");
      return;
    }

    try {
      const { data } = await registerMutation({
        variables: {
          input: { email, password, firstName, lastName }
        },
      });

      if (data?.register.token) {
        setAuthToken(data.register.token);
        // Token is saved to localStorage and user will be fetched by AuthProvider
        // Redirect will happen via navigation after successful registration
      }
    } catch (err) {
      // Error is handled by Apollo and displayed via error state
      console.error("Registration error:", err);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {(error || validationError) && (
        <Alert variant="danger">
          {validationError || error?.message || "Failed to register. Please try again."}
        </Alert>
      )}

      <Form.Group className="mb-3" controlId="firstName">
        <Form.Label>First Name</Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter first name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          required
          disabled={loading}
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="lastName">
        <Form.Label>Last Name</Form.Label>
        <Form.Control
          type="text"
          placeholder="Enter last name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          required
          disabled={loading}
        />
      </Form.Group>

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
          placeholder="Password (min 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
          minLength={6}
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="confirmPassword">
        <Form.Label>Confirm Password</Form.Label>
        <Form.Control
          type="password"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          disabled={loading}
          minLength={6}
        />
      </Form.Group>

      <Button variant="primary" type="submit" disabled={loading} className="w-100">
        {loading ? "Creating Account..." : "Register"}
      </Button>
    </Form>
  );
};
