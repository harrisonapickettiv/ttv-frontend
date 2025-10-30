import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Table, Button, Alert, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";
import { GET_GAMES, DELETE_GAME } from "@/apollo/queries/games";
import { Loading } from "@/components/common/Loading";
import { ConfirmModal } from "@/components/common/ConfirmModal";

interface Game {
  id: string;
  name: string;
  price: number;
  stock: number;
  publisher: {
    id: string;
    name: string;
  };
  categories: Array<{
    id: string;
    name: string;
  }>;
}

interface GamesData {
  games: Game[];
}

interface DeleteGameVariables {
  id: string;
}

export const GamesManagement = () => {
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [gameToDelete, setGameToDelete] = useState<{ id: string; name: string } | null>(null);

  const { loading, error, data, refetch } = useQuery<GamesData>(GET_GAMES);
  const [deleteGameMutation] = useMutation<boolean, DeleteGameVariables>(DELETE_GAME);

  const handleDeleteClick = (id: string, name: string) => {
    setGameToDelete({ id, name });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!gameToDelete) return;

    try {
      setDeleteError(null);
      await deleteGameMutation({
        variables: { id: gameToDelete.id },
      });
      setShowDeleteModal(false);
      setGameToDelete(null);
      refetch();
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete game");
      setShowDeleteModal(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setGameToDelete(null);
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <Container>
        <Alert variant="danger">Error loading games: {error.message}</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Games Management</h1>
        <Link to="/admin/games/new">
          <Button variant="primary">
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            Add New Game
          </Button>
        </Link>
      </div>

      {deleteError && (
        <Alert variant="danger" dismissible onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      {data?.games.length === 0 ? (
        <Alert variant="info">
          No games found. <Link to="/admin/games/new">Add your first game</Link>
        </Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Name</th>
              <th>Publisher</th>
              <th>Categories</th>
              <th>Price</th>
              <th>Stock</th>
              <th style={{ width: "150px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.games.map((game) => (
              <tr key={game.id}>
                <td>
                  <Link to={`/games/${game.id}`}>{game.name}</Link>
                </td>
                <td>{game.publisher.name}</td>
                <td>
                  {game.categories.map((cat) => (
                    <Badge key={cat.id} bg="secondary" className="me-1">
                      {cat.name}
                    </Badge>
                  ))}
                </td>
                <td>${game.price.toFixed(2)}</td>
                <td>
                  <Badge bg={game.stock > 0 ? "success" : "danger"}>
                    {game.stock}
                  </Badge>
                </td>
                <td>
                  <Link to={`/admin/games/${game.id}/edit`}>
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
                    onClick={() => handleDeleteClick(game.id, game.name)}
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
        title="Delete Game"
        message={`Are you sure you want to delete "${gameToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </Container>
  );
};
