import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Form, Button, Alert, Card, Row, Col } from "react-bootstrap";
import { GET_PUBLISHER, CREATE_PUBLISHER, UPDATE_PUBLISHER } from "@/apollo/queries/publishers";
import { Loading } from "@/components/common/Loading";

interface PublisherFormData {
  name: string;
  country: string;
  website: string;
}

interface Publisher {
  id: string;
  name: string;
  country: string;
  website: string;
}

interface PublisherData {
  publisher: Publisher;
}

export const PublisherForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<PublisherFormData>({
    name: "",
    country: "",
    website: "",
  });

  const { data: publisherData, loading: publisherLoading } = useQuery<PublisherData>(GET_PUBLISHER, {
    variables: { id },
    skip: !isEditMode,
  });

  const [createPublisher, { loading: creating, error: createError }] = useMutation(CREATE_PUBLISHER);
  const [updatePublisher, { loading: updating, error: updateError }] = useMutation(UPDATE_PUBLISHER);

  useEffect(() => {
    if (isEditMode && publisherData?.publisher) {
      const publisher = publisherData.publisher;
      setFormData({
        name: publisher.name,
        country: publisher.country || "",
        website: publisher.website || "",
      });
    }
  }, [isEditMode, publisherData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const input = {
      name: formData.name,
      country: formData.country || undefined,
      website: formData.website || undefined,
    };

    try {
      if (isEditMode) {
        await updatePublisher({ variables: { id, input } });
      } else {
        await createPublisher({ variables: { input } });
      }
      navigate("/admin/publishers");
    } catch (err) {
      console.error("Error saving publisher:", err);
    }
  };

  if (publisherLoading) return <Loading />;

  const loading = creating || updating;
  const error = createError || updateError;

  return (
    <Container>
      <Card>
        <Card.Body>
          <h1 className="mb-4">{isEditMode ? "Edit Publisher" : "Add New Publisher"}</h1>

          {error && (
            <Alert variant="danger">
              {error.message || "Failed to save publisher"}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={loading}
                    placeholder="Enter publisher name"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Country</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    disabled={loading}
                    placeholder="e.g., USA, Germany, Japan"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Website</Form.Label>
                  <Form.Control
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    disabled={loading}
                    placeholder="https://example.com"
                  />
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex gap-2">
              <Button type="submit" variant="success" disabled={loading}>
                {loading ? "Saving..." : isEditMode ? "Update Publisher" : "Create Publisher"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/admin/publishers")}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};
