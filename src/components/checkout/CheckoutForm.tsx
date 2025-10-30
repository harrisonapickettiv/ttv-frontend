import { useState } from "react";
import type { FormEvent } from "react";
import { Form, Button, Alert } from "react-bootstrap";

export interface ShippingInfo {
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingZip: string;
  shippingCountry: string;
}

interface CheckoutFormProps {
  onSubmit: (shippingInfo: ShippingInfo) => Promise<void>;
  loading?: boolean;
  error?: string;
}

export const CheckoutForm = ({ onSubmit, loading, error }: CheckoutFormProps) => {
  const [formData, setFormData] = useState<ShippingInfo>({
    shippingName: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingZip: "",
    shippingCountry: "USA",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <Form onSubmit={handleSubmit}>
      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      <h4 className="mb-3">Shipping Information</h4>

      <Form.Group className="mb-3" controlId="shippingName">
        <Form.Label>Full Name</Form.Label>
        <Form.Control
          type="text"
          name="shippingName"
          value={formData.shippingName}
          onChange={handleChange}
          required
          disabled={loading}
          placeholder="John Doe"
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="shippingAddress">
        <Form.Label>Street Address</Form.Label>
        <Form.Control
          type="text"
          name="shippingAddress"
          value={formData.shippingAddress}
          onChange={handleChange}
          required
          disabled={loading}
          placeholder="123 Main St"
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="shippingCity">
        <Form.Label>City</Form.Label>
        <Form.Control
          type="text"
          name="shippingCity"
          value={formData.shippingCity}
          onChange={handleChange}
          required
          disabled={loading}
          placeholder="New York"
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="shippingState">
        <Form.Label>State/Province</Form.Label>
        <Form.Control
          type="text"
          name="shippingState"
          value={formData.shippingState}
          onChange={handleChange}
          required
          disabled={loading}
          placeholder="NY"
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="shippingZip">
        <Form.Label>ZIP/Postal Code</Form.Label>
        <Form.Control
          type="text"
          name="shippingZip"
          value={formData.shippingZip}
          onChange={handleChange}
          required
          disabled={loading}
          placeholder="10001"
        />
      </Form.Group>

      <Form.Group className="mb-3" controlId="shippingCountry">
        <Form.Label>Country</Form.Label>
        <Form.Select
          name="shippingCountry"
          value={formData.shippingCountry}
          onChange={handleChange}
          required
          disabled={loading}
        >
          <option value="USA">United States</option>
          <option value="Canada">Canada</option>
          <option value="UK">United Kingdom</option>
          <option value="Other">Other</option>
        </Form.Select>
      </Form.Group>

      <Button
        variant="primary"
        type="submit"
        size="lg"
        className="w-100"
        disabled={loading}
      >
        {loading ? "Processing..." : "Place Order"}
      </Button>
    </Form>
  );
};
