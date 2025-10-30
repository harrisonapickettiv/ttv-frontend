import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Table, Button, Alert, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";
import { GET_CATEGORIES, DELETE_CATEGORY } from "@/apollo/queries/categories";
import { Loading } from "@/components/common/Loading";
import { ConfirmModal } from "@/components/common/ConfirmModal";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

interface CategoriesData {
  categories: Category[];
}

interface DeleteCategoryVariables {
  id: string;
}

export const CategoriesManagement = () => {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: string; name: string } | null>(null);

  const { loading, error, data, refetch } = useQuery<CategoriesData>(GET_CATEGORIES);
  const [deleteCategoryMutation] = useMutation<boolean, DeleteCategoryVariables>(DELETE_CATEGORY);

  const handleDeleteClick = (id: string, name: string) => {
    setCategoryToDelete({ id, name });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      setDeleteError(null);
      await deleteCategoryMutation({
        variables: { id: categoryToDelete.id },
      });
      setShowDeleteModal(false);
      setCategoryToDelete(null);
      refetch();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete category");
      setShowDeleteModal(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setCategoryToDelete(null);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <Alert variant="danger">Error loading categories: {error.message}</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Categories Management</h1>
        <Link to="/admin/categories/new">
          <Button variant="info">
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Add New Category
          </Button>
        </Link>
      </div>

      {deleteError && (
        <Alert variant="danger" dismissible onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      {data?.categories.length === 0 ? (
        <Alert variant="info">
          No categories found. <Link to="/admin/categories/new">Add your first category</Link>
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Description</th>
              <th style={{ width: "150px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.categories.map((category) => (
              <tr key={category.id}>
                <td>
                  <Badge bg="info">{category.name}</Badge>
                </td>
                <td>
                  <code>{category.slug}</code>
                </td>
                <td>
                  {category.description ? (
                    <span>{category.description}</span>
                  ) : (
                    <span className="text-muted">No description</span>
                  )}
                </td>
                <td>
                  <Link to={`/admin/categories/${category.id}/edit`}>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="me-2"
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </Button>
                  </Link>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleDeleteClick(category.id, category.name)}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <ConfirmModal
        show={showDeleteModal}
        title="Delete Category"
        message={`Are you sure you want to delete "${categoryToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </Container>
  );
};
