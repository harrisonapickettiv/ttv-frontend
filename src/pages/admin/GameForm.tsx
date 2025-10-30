import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Container, Form, Button, Alert, Card, Row, Col } from "react-bootstrap";
import { GET_GAME, CREATE_GAME, UPDATE_GAME } from "@/apollo/queries/games";
import { gql } from "@apollo/client";
import { Loading } from "@/components/common/Loading";

const GET_PUBLISHERS = gql`
  query GetPublishers {
    publishers {
      id
      name
    }
  }
`;

const GET_CATEGORIES = gql`
  query GetCategories {
    categories {
      id
      name
    }
  }
`;

const GET_MECHANICS = gql`
  query GetMechanics {
    mechanics {
      id
      name
    }
  }
`;

const GET_DESIGNERS = gql`
  query GetDesigners {
    designers {
      id
      name
    }
  }
`;

interface GameFormData {
  name: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  playtime: number;
  price: number;
  stock: number;
  imageUrl: string;
  publisherId: string;
  categoryIds: string[];
  mechanicIds: string[];
  designerIds: string[];
}

interface Publisher {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

interface Mechanic {
  id: string;
  name: string;
}

interface Designer {
  id: string;
  name: string;
}

interface GameData {
  game: {
    id: string;
    name: string;
    description: string;
    minPlayers: number;
    maxPlayers: number;
    playtime: number;
    price: number;
    stock: number;
    imageUrl: string;
    publisher: Publisher;
    categories: Category[];
    mechanics: Mechanic[];
    designers: Designer[];
  };
}

interface PublishersData {
  publishers: Publisher[];
}

interface CategoriesData {
  categories: Category[];
}

interface MechanicsData {
  mechanics: Mechanic[];
}

interface DesignersData {
  designers: Designer[];
}

export const GameForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState<GameFormData>({
    name: "",
    description: "",
    minPlayers: 1,
    maxPlayers: 4,
    playtime: 30,
    price: 0,
    stock: 0,
    imageUrl: "",
    publisherId: "",
    categoryIds: [],
    mechanicIds: [],
    designerIds: [],
  });

  const { data: gameData, loading: gameLoading } = useQuery<GameData>(GET_GAME, {
    variables: { id },
    skip: !isEditMode,
  });

  const { data: publishersData } = useQuery<PublishersData>(GET_PUBLISHERS);
  const { data: categoriesData } = useQuery<CategoriesData>(GET_CATEGORIES);
  const { data: mechanicsData } = useQuery<MechanicsData>(GET_MECHANICS);
  const { data: designersData } = useQuery<DesignersData>(GET_DESIGNERS);

  const [createGame, { loading: creating, error: createError }] = useMutation(CREATE_GAME);
  const [updateGame, { loading: updating, error: updateError }] = useMutation(UPDATE_GAME);

  useEffect(() => {
    if (isEditMode && gameData?.game) {
      const game = gameData.game;
      setFormData({
        name: game.name,
        description: game.description || "",
        minPlayers: game.minPlayers,
        maxPlayers: game.maxPlayers,
        playtime: game.playtime,
        price: game.price,
        stock: game.stock,
        imageUrl: game.imageUrl || "",
        publisherId: game.publisher.id,
        categoryIds: game.categories.map((c) => c.id),
        mechanicIds: game.mechanics.map((m) => m.id),
        designerIds: game.designers.map((d) => d.id),
      });
    }
  }, [isEditMode, gameData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const input = {
      name: formData.name,
      description: formData.description || undefined,
      minPlayers: formData.minPlayers,
      maxPlayers: formData.maxPlayers,
      playtime: formData.playtime,
      price: formData.price,
      stock: formData.stock,
      imageUrl: formData.imageUrl || undefined,
      publisherId: formData.publisherId,
      categoryIds: formData.categoryIds.length > 0 ? formData.categoryIds : undefined,
      mechanicIds: formData.mechanicIds.length > 0 ? formData.mechanicIds : undefined,
      designerIds: formData.designerIds.length > 0 ? formData.designerIds : undefined,
    };

    try {
      if (isEditMode) {
        await updateGame({ variables: { id, input } });
      } else {
        await createGame({ variables: { input } });
      }
      navigate("/admin/games");
    } catch (err) {
      console.error("Error saving game:", err);
    }
  };

  const handleMultiSelect = (e: React.ChangeEvent<HTMLSelectElement>, field: keyof GameFormData) => {
    const selected = Array.from(e.target.selectedOptions, (option) => option.value);
    setFormData({ ...formData, [field]: selected });
  };

  if (gameLoading) return <Loading />;

  const loading = creating || updating;
  const error = createError || updateError;

  return (
    <Container>
      <Card>
        <Card.Body>
          <h1 className="mb-4">{isEditMode ? "Edit Game" : "Add New Game"}</h1>

          {error && (
            <Alert variant="danger">
              {error.message || "Failed to save game"}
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
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Publisher *</Form.Label>
                  <Form.Select
                    value={formData.publisherId}
                    onChange={(e) => setFormData({ ...formData, publisherId: e.target.value })}
                    required
                    disabled={loading}
                  >
                    <option value="">Select Publisher</option>
                    {publishersData?.publishers.map((pub) => (
                      <option key={pub.id} value={pub.id}>
                        {pub.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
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
              />
            </Form.Group>

            <Row>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Min Players *</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={formData.minPlayers}
                    onChange={(e) => setFormData({ ...formData, minPlayers: parseInt(e.target.value) })}
                    required
                    disabled={loading}
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Max Players *</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={formData.maxPlayers}
                    onChange={(e) => setFormData({ ...formData, maxPlayers: parseInt(e.target.value) })}
                    required
                    disabled={loading}
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Playtime (min) *</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={formData.playtime}
                    onChange={(e) => setFormData({ ...formData, playtime: parseInt(e.target.value) })}
                    required
                    disabled={loading}
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Price *</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                    required
                    disabled={loading}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Stock *</Form.Label>
                  <Form.Control
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                    required
                    disabled={loading}
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Image URL</Form.Label>
                  <Form.Control
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    disabled={loading}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Categories</Form.Label>
                  <Form.Select
                    multiple
                    value={formData.categoryIds}
                    onChange={(e) => handleMultiSelect(e, "categoryIds")}
                    disabled={loading}
                    htmlSize={5}
                  >
                    {categoriesData?.categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Text className="text-muted">
                    Hold Ctrl/Cmd to select multiple
                  </Form.Text>
                </Form.Group>
              </Col>

              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Mechanics</Form.Label>
                  <Form.Select
                    multiple
                    value={formData.mechanicIds}
                    onChange={(e) => handleMultiSelect(e, "mechanicIds")}
                    disabled={loading}
                    htmlSize={5}
                  >
                    {mechanicsData?.mechanics.map((mech) => (
                      <option key={mech.id} value={mech.id}>
                        {mech.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Text className="text-muted">
                    Hold Ctrl/Cmd to select multiple
                  </Form.Text>
                </Form.Group>
              </Col>

              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Designers</Form.Label>
                  <Form.Select
                    multiple
                    value={formData.designerIds}
                    onChange={(e) => handleMultiSelect(e, "designerIds")}
                    disabled={loading}
                    htmlSize={5}
                  >
                    {designersData?.designers.map((designer) => (
                      <option key={designer.id} value={designer.id}>
                        {designer.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Text className="text-muted">
                    Hold Ctrl/Cmd to select multiple
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex gap-2">
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? "Saving..." : isEditMode ? "Update Game" : "Create Game"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/admin/games")}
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
