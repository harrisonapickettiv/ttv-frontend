import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Form, Button, Alert, Card, Row, Col } from "react-bootstrap";
import { GET_CATEGORY, CREATE_CATEGORY, UPDATE_CATEGORY } from "@/apollo/queries/categories";
import { Loading } from "@/components/common/Loading";
import { SlugInput } from "@/components/common/SlugInput";

interface CategoryFormData {
  name: string;
  slug: string;
  description: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
}

interface CategoryData {
  category: Category;
}

export const CategoryForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<CategoryFormData>({
    name: "",
    slug: "",
    description: "",
  });

  const { data: categoryData, loading: categoryLoading } = useQuery<CategoryData>(GET_CATEGORY, {
    variables: { id },
    skip: !isEditMode,
  });

  const [createCategory, { loading: creating, error: createError }] = useMutation(CREATE_CATEGORY);
  const [updateCategory, { loading: updating, error: updateError }] = useMutation(UPDATE_CATEGORY);

  useEffect(() => {
    if (isEditMode && categoryData?.category) {
      const category = categoryData.category;
      setFormData({
        name: category.name,
        slug: category.slug,
        description: category.description || "",
      });
    }
  }, [isEditMode, categoryData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const input = {
      name: formData.name,
      slug: formData.slug,
      description: formData.description || undefined,
    };

    try {
      if (isEditMode) {
        await updateCategory({ variables: { id, input } });
      } else {
        await createCategory({ variables: { input } });
      }
      navigate("/admin/categories");
    } catch (err) {
      console.error("Error saving category:", err);
    }
  };

  if (categoryLoading) return <Loading />;

  const loading = creating || updating;
  const error = createError || updateError;

  return (
    <Container>
      <Card>
        <Card.Body>
          <h1 className="mb-4">{isEditMode ? "Edit Category" : "Add New Category"}</h1>

          {error && (
            <Alert variant="danger">
              {error.message || "Failed to save category"}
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
                    placeholder="e.g., Strategy, Party Games"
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
                placeholder="Brief description of this category"
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" variant="info" disabled={loading}>
                {loading ? "Saving..." : isEditMode ? "Update Category" : "Create Category"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/admin/categories")}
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
