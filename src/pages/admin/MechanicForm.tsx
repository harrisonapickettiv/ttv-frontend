import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Form, Button, Alert, Card, Row, Col } from "react-bootstrap";
import { GET_MECHANIC, CREATE_MECHANIC, UPDATE_MECHANIC } from "@/apollo/queries/mechanics";
import { Loading } from "@/components/common/Loading";
import { SlugInput } from "@/components/common/SlugInput";

interface MechanicFormData {
  name: string;
  slug: string;
  description: string;
}

interface Mechanic {
  id: string;
  name: string;
  slug: string;
  description: string;
}

interface MechanicData {
  mechanic: Mechanic;
}

export const MechanicForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<MechanicFormData>({
    name: "",
    slug: "",
    description: "",
  });

  const { data: mechanicData, loading: mechanicLoading } = useQuery<MechanicData>(GET_MECHANIC, {
    variables: { id },
    skip: !isEditMode,
  });

  const [createMechanic, { loading: creating, error: createError }] = useMutation(CREATE_MECHANIC);
  const [updateMechanic, { loading: updating, error: updateError }] = useMutation(UPDATE_MECHANIC);

  useEffect(() => {
    if (isEditMode && mechanicData?.mechanic) {
      const mechanic = mechanicData.mechanic;
      setFormData({
        name: mechanic.name,
        slug: mechanic.slug,
        description: mechanic.description || "",
      });
    }
  }, [isEditMode, mechanicData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const input = {
      name: formData.name,
      slug: formData.slug,
      description: formData.description || undefined,
    };

    try {
      if (isEditMode) {
        await updateMechanic({ variables: { id, input } });
      } else {
        await createMechanic({ variables: { input } });
      }
      navigate("/admin/mechanics");
    } catch (err) {
      console.error("Error saving mechanic:", err);
    }
  };

  if (mechanicLoading) return <Loading />;

  const loading = creating || updating;
  const error = createError || updateError;

  return (
    <Container>
      <Card>
        <Card.Body>
          <h1 className="mb-4">{isEditMode ? "Edit Mechanic" : "Add New Mechanic"}</h1>

          {error && (
            <Alert variant="danger">
              {error.message || "Failed to save mechanic"}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={loading}
                    placeholder="e.g., Deck Building, Worker Placement"
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <SlugInput
                  value={formData.slug}
                  onChange={(slug) => setFormData({ ...formData, slug })}
                  sourceName={formData.name}
                  disabled={loading}
                  isEditMode={isEditMode}
                />
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                disabled={loading}
                placeholder="Brief description of this mechanic"
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" variant="warning" disabled={loading}>
                {loading ? "Saving..." : isEditMode ? "Update Mechanic" : "Create Mechanic"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/admin/mechanics")}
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
