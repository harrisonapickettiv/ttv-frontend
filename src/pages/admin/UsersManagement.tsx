import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Table, Button, Alert, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";
import { GET_USERS, DELETE_USER } from "@/apollo/queries/users";
import { Loading } from "@/components/common/Loading";
import { ConfirmModal } from "@/components/common/ConfirmModal";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

interface UsersData {
  users: User[];
}

interface DeleteUserVariables {
  id: string;
}

export const UsersManagement = () => {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{ id: string; name: string } | null>(null);

  const { loading, error, data, refetch } = useQuery<UsersData>(GET_USERS);
  const [deleteUserMutation] = useMutation<boolean, DeleteUserVariables>(DELETE_USER);

  const handleDeleteClick = (id: string, firstName: string, lastName: string) => {
    setUserToDelete({ id, name: `${firstName} ${lastName}` });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    try {
      setDeleteError(null);
      await deleteUserMutation({
        variables: { id: userToDelete.id },
      });
      setShowDeleteModal(false);
      setUserToDelete(null);
      refetch();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete user");
      setShowDeleteModal(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <Alert variant="danger">Error loading users: {error.message}</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Users Management</h1>
      </div>

      {deleteError && (
        <Alert variant="danger" dismissible onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      {data?.users.length === 0 ? (
        <Alert variant="info">No users found.</Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created</th>
              <th style={{ width: "150px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.users.map((user) => (
              <tr key={user.id}>
                <td>
                  {user.firstName} {user.lastName}
                </td>
                <td>{user.email}</td>
                <td>
                  <Badge bg={user.role === "ADMIN" ? "danger" : "primary"}>
                    {user.role}
                  </Badge>
                </td>
                <td>
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td>
                  <Link to={`/admin/users/${user.id}/edit`}>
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
                    onClick={() => handleDeleteClick(user.id, user.firstName, user.lastName)}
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
        title="Delete User"
        message={`Are you sure you want to delete "${userToDelete?.name}"? This action cannot be undone and will delete all related data (reviews, cart, orders).`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </Container>
  );
};