import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Table, Button, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";
import { GET_DESIGNERS, DELETE_DESIGNER } from "@/apollo/queries/designers";
import { Loading } from "@/components/common/Loading";
import { ConfirmModal } from "@/components/common/ConfirmModal";

interface Designer {
  id: string;
  name: string;
  bio: string;
  website: string;
  createdAt: string;
  updatedAt: string;
}

interface DesignersData {
  designers: Designer[];
}

interface DeleteDesignerVariables {
  id: string;
}

export const DesignersManagement = () => {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [designerToDelete, setDesignerToDelete] = useState<{ id: string; name: string } | null>(null);

  const { loading, error, data, refetch } = useQuery<DesignersData>(GET_DESIGNERS);
  const [deleteDesignerMutation] = useMutation<boolean, DeleteDesignerVariables>(DELETE_DESIGNER);

  const handleDeleteClick = (id: string, name: string) => {
    setDesignerToDelete({ id, name });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!designerToDelete) return;

    try {
      setDeleteError(null);
      await deleteDesignerMutation({
        variables: { id: designerToDelete.id },
      });
      setShowDeleteModal(false);
      setDesignerToDelete(null);
      refetch();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete designer");
      setShowDeleteModal(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setDesignerToDelete(null);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <Alert variant="danger">Error loading designers: {error.message}</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Designers Management</h1>
        <Link to="/admin/designers/new">
          <Button variant="success">
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Add New Designer
          </Button>
        </Link>
      </div>

      {deleteError && (
        <Alert variant="danger" dismissible onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      {data?.designers.length === 0 ? (
        <Alert variant="info">
          No designers found. <Link to="/admin/designers/new">Add your first designer</Link>
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Name</th>
              <th>Bio</th>
              <th>Website</th>
              <th style={{ width: "150px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.designers.map((designer) => (
              <tr key={designer.id}>
                <td>{designer.name}</td>
                <td>
                  {designer.bio ? (
                    <span className="text-truncate" style={{ maxWidth: "300px", display: "inline-block" }}>
                      {designer.bio}
                    </span>
                  ) : (
                    <span className="text-muted">N/A</span>
                  )}
                </td>
                <td>
                  {designer.website ? (
                    <a href={designer.website} target="_blank" rel="noopener noreferrer">
                      {designer.website}
                    </a>
                  ) : (
                    <span className="text-muted">N/A</span>
                  )}
                </td>
                <td>
                  <Link to={`/admin/designers/${designer.id}/edit`}>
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
                    onClick={() => handleDeleteClick(designer.id, designer.name)}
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
        title="Delete Designer"
        message={`Are you sure you want to delete "${designerToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </Container>
  );
};
