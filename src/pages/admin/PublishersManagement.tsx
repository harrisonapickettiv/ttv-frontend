import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Table, Button, Alert, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";
import { GET_PUBLISHERS, DELETE_PUBLISHER } from "@/apollo/queries/publishers";
import { Loading } from "@/components/common/Loading";
import { ConfirmModal } from "@/components/common/ConfirmModal";

interface Publisher {
  id: string;
  name: string;
  country: string;
  website: string;
  createdAt: string;
  updatedAt: string;
}

interface PublishersData {
  publishers: Publisher[];
}

interface DeletePublisherVariables {
  id: string;
}

export const PublishersManagement = () => {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [publisherToDelete, setPublisherToDelete] = useState<{ id: string; name: string } | null>(null);

  const { loading, error, data, refetch } = useQuery<PublishersData>(GET_PUBLISHERS);
  const [deletePublisherMutation] = useMutation<boolean, DeletePublisherVariables>(DELETE_PUBLISHER);

  const handleDeleteClick = (id: string, name: string) => {
    setPublisherToDelete({ id, name });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!publisherToDelete) return;

    try {
      setDeleteError(null);
      await deletePublisherMutation({
        variables: { id: publisherToDelete.id },
      });
      setShowDeleteModal(false);
      setPublisherToDelete(null);
      refetch();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete publisher");
      setShowDeleteModal(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setPublisherToDelete(null);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <Alert variant="danger">Error loading publishers: {error.message}</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Publishers Management</h1>
        <Link to="/admin/publishers/new">
          <Button variant="success">
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Add New Publisher
          </Button>
        </Link>
      </div>

      {deleteError && (
        <Alert variant="danger" dismissible onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      {data?.publishers.length === 0 ? (
        <Alert variant="info">
          No publishers found. <Link to="/admin/publishers/new">Add your first publisher</Link>
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Name</th>
              <th>Country</th>
              <th>Website</th>
              <th style={{ width: "150px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.publishers.map((publisher) => (
              <tr key={publisher.id}>
                <td>{publisher.name}</td>
                <td>
                  {publisher.country ? (
                    <Badge bg="secondary">{publisher.country}</Badge>
                  ) : (
                    <span className="text-muted">N/A</span>
                  )}
                </td>
                <td>
                  {publisher.website ? (
                    <a href={publisher.website} target="_blank" rel="noopener noreferrer">
                      {publisher.website}
                    </a>
                  ) : (
                    <span className="text-muted">N/A</span>
                  )}
                </td>
                <td>
                  <Link to={`/admin/publishers/${publisher.id}/edit`}>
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
                    onClick={() => handleDeleteClick(publisher.id, publisher.name)}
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
        title="Delete Publisher"
        message={`Are you sure you want to delete "${publisherToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </Container>
  );
};
