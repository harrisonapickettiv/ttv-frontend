import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Table, Button, Alert, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";
import { GET_MECHANICS, DELETE_MECHANIC } from "@/apollo/queries/mechanics";
import { Loading } from "@/components/common/Loading";
import { ConfirmModal } from "@/components/common/ConfirmModal";

interface Mechanic {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

interface MechanicsData {
  mechanics: Mechanic[];
}

interface DeleteMechanicVariables {
  id: string;
}

export const MechanicsManagement = () => {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [mechanicToDelete, setMechanicToDelete] = useState<{ id: string; name: string } | null>(null);

  const { loading, error, data, refetch } = useQuery<MechanicsData>(GET_MECHANICS);
  const [deleteMechanicMutation] = useMutation<boolean, DeleteMechanicVariables>(DELETE_MECHANIC);

  const handleDeleteClick = (id: string, name: string) => {
    setMechanicToDelete({ id, name });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!mechanicToDelete) return;

    try {
      setDeleteError(null);
      await deleteMechanicMutation({
        variables: { id: mechanicToDelete.id },
      });
      setShowDeleteModal(false);
      setMechanicToDelete(null);
      refetch();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete mechanic");
      setShowDeleteModal(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setMechanicToDelete(null);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <Alert variant="danger">Error loading mechanics: {error.message}</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Mechanics Management</h1>
        <Link to="/admin/mechanics/new">
          <Button variant="warning">
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Add New Mechanic
          </Button>
        </Link>
      </div>

      {deleteError && (
        <Alert variant="danger" dismissible onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      {data?.mechanics.length === 0 ? (
        <Alert variant="info">
          No mechanics found. <Link to="/admin/mechanics/new">Add your first mechanic</Link>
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
            {data?.mechanics.map((mechanic) => (
              <tr key={mechanic.id}>
                <td>
                  <Badge bg="warning" text="dark">{mechanic.name}</Badge>
                </td>
                <td>
                  <code>{mechanic.slug}</code>
                </td>
                <td>
                  {mechanic.description ? (
                    <span>{mechanic.description}</span>
                  ) : (
                    <span className="text-muted">No description</span>
                  )}
                </td>
                <td>
                  <Link to={`/admin/mechanics/${mechanic.id}/edit`}>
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
                    onClick={() => handleDeleteClick(mechanic.id, mechanic.name)}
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
        title="Delete Mechanic"
        message={`Are you sure you want to delete "${mechanicToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </Container>
  );
};
