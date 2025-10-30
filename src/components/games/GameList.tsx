import { Row, Col } from "react-bootstrap";
import { GameCard } from "./GameCard";

interface Game {
  id: string;
  name: string;
  description: string | null;
  minPlayers: number;
  maxPlayers: number;
  playtime: number;
  price: number;
  stock: number;
  imageUrl: string | null;
  averageRating: number | null;
  reviewCount: number;
  publisher: {
    id: string;
    name: string;
  };
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}

interface GameListProps {
  games: Game[];
}

export const GameList = ({ games }: GameListProps) => {
  if (games.length === 0) {
    return (
      <div className="text-center py-5">
        <h3 className="text-muted">No games found</h3>
      </div>
    );
  }

  return (
    <Row xs={1} md={2} lg={3} xl={4} className="g-4">
      {games.map((game) => (
        <Col key={game.id}>
          <GameCard
            id={game.id}
            name={game.name}
            price={game.price}
            imageUrl={game.imageUrl || undefined}
            minPlayers={game.minPlayers}
            maxPlayers={game.maxPlayers}
            playtimeMinutes={game.playtime}
            averageRating={game.averageRating || undefined}
          />
        </Col>
      ))}
    </Row>
  );
};
