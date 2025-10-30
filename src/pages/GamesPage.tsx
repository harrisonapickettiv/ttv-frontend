import { useState } from "react";
import { Container, Row, Col, Form } from "react-bootstrap";
import { useQuery } from "@apollo/client/react";
import { GameCard } from "@/components/games/GameCard";
import { GameGridSkeleton } from "@/components/common/LoadingSkeleton";
import { GET_GAMES } from "@/apollo/queries/games";

interface Game {
  id: string;
  name: string;
  price: number;
  imageUrl: string | null;
  minPlayers: number;
  maxPlayers: number;
  playtime: number;
  averageRating: number | null;
}

interface GamesData {
  games: Game[];
}

export const GamesPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");

  const { data, loading, error } = useQuery<GamesData>(GET_GAMES);

  const filteredGames = data?.games
    ?.filter((game: Game) =>
      game.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a: Game, b: Game) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating")
        return (b.averageRating || 0) - (a.averageRating || 0);
      return a.name.localeCompare(b.name);
    });

  return (
    <Container>
      <div className="mb-4">
        <h1 className="mb-3">Browse Games</h1>

        <Row className="g-3 mb-4">
          <Col md={8}>
            <Form.Control
              type="search"
              placeholder="Search games..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="lg"
            />
          </Col>
          <Col md={4}>
            <Form.Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              size="lg"
            >
              <option value="name">Sort by Name</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </Form.Select>
          </Col>
        </Row>
      </div>

      {loading && <GameGridSkeleton />}

      {error && (
        <div className="alert alert-danger">
          Error loading games: {error.message}
        </div>
      )}

      {filteredGames && filteredGames.length === 0 && (
        <div className="text-center py-5">
          <h3>No games found</h3>
          <p className="text-muted">Try adjusting your search</p>
        </div>
      )}

      {filteredGames && (
        <Row xs={1} sm={2} lg={3} xl={4} className="g-4">
          {filteredGames.map((game: Game) => (
            <Col key={game.id}>
              <GameCard
                id={game.id}
                name={game.name}
                price={game.price}
                imageUrl={game.imageUrl ?? undefined}
                minPlayers={game.minPlayers}
                maxPlayers={game.maxPlayers}
                playtimeMinutes={game.playtime}
                averageRating={game.averageRating ?? undefined}
              />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};
