import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Form, Button, Alert, Card, Row, Col } from "react-bootstrap";
import { GET_DESIGNER, CREATE_DESIGNER, UPDATE_DESIGNER } from "@/apollo/queries/designers";
import { Loading } from "@/components/common/Loading";

interface DesignerFormData {
  name: string;
  bio: string;
  website: string;
}

interface Designer {
  id: string;
  name: string;
  bio: string;
  website: string;
}

interface DesignerData {
  designer: Designer;
}

export const DesignerForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<DesignerFormData>({
    name: "",
    bio: "",
    website: "",
  });

  const { data: designerData, loading: designerLoading } = useQuery<DesignerData>(GET_DESIGNER, {
    variables: { id },
    skip: !isEditMode,
  });

  const [createDesigner, { loading: creating, error: createError }] = useMutation(CREATE_DESIGNER);
  const [updateDesigner, { loading: updating, error: updateError }] = useMutation(UPDATE_DESIGNER);

  useEffect(() => {
    if (isEditMode && designerData?.designer) {
      const designer = designerData.designer;
      setFormData({
        name: designer.name,
        bio: designer.bio || "",
        website: designer.website || "",
      });
    }
  }, [isEditMode, designerData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const input = {
      name: formData.name,
      bio: formData.bio || undefined,
      website: formData.website || undefined,
    };

    try {
      if (isEditMode) {
        await updateDesigner({ variables: { id, input } });
      } else {
        await createDesigner({ variables: { input } });
      }
      navigate("/admin/designers");
    } catch (err) {
      console.error("Error saving designer:", err);
    }
  };

  if (designerLoading) return <Loading />;

  const loading = creating || updating;
  const error = createError || updateError;

  return (
    <Container>
      <Card>
        <Card.Body>
          <h1 className="mb-4">{isEditMode ? "Edit Designer" : "Add New Designer"}</h1>

          {error && (
            <Alert variant="danger">
              {error.message || "Failed to save designer"}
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
                    placeholder="Enter designer name"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Bio</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                disabled={loading}
                placeholder="Brief biography of the designer"
              />
            </Form.Group>

            <Row>
              <Col md={12}>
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
                {loading ? "Saving..." : isEditMode ? "Update Designer" : "Create Designer"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/admin/designers")}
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
