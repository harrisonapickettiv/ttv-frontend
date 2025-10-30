import { Link } from "react-router-dom";
import { Card, Badge } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUsers, faClock, faStar } from "@fortawesome/free-solid-svg-icons";

interface GameCardProps {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  minPlayers: number;
  maxPlayers: number;
  playtimeMinutes: number;
  averageRating?: number;
  isNew?: boolean;
  isFeatured?: boolean;
  onSale?: boolean;
}

export const GameCard = ({
  id,
  name,
  price,
  imageUrl,
  minPlayers,
  maxPlayers,
  playtimeMinutes,
  averageRating,
  isNew,
  isFeatured,
  onSale,
}: GameCardProps) => {
  const defaultImage = "/placeholder-game.png"; // You'll need to add this

  return (
    <Link to={`/games/${id}`} className="text-decoration-none">
      <Card className="game-card h-100">
        <div className="game-image-container">
          <Card.Img variant="top" src={imageUrl || defaultImage} alt={name} />

          {/* Badges */}
          {isNew && <Badge className="game-badge badge-new">New</Badge>}
          {isFeatured && (
            <Badge className="game-badge badge-featured">Featured</Badge>
          )}
          {onSale && <Badge className="game-badge badge-sale">Sale</Badge>}
        </div>

        <Card.Body className="game-info d-flex flex-column">
          <Card.Title className="game-title">{name}</Card.Title>

          <div className="game-meta">
            <div className="meta-item">
              <FontAwesomeIcon icon={faUsers} />
              <span>
                {minPlayers === maxPlayers
                  ? minPlayers
                  : `${minPlayers}-${maxPlayers}`}
              </span>
            </div>
            <div className="meta-item">
              <FontAwesomeIcon icon={faClock} />
              <span>{playtimeMinutes} min</span>
            </div>
          </div>

          <div className="game-price-row mt-auto">
            <div className="game-price">${price.toFixed(2)}</div>
            {averageRating && (
              <div className="game-rating" data-testid="game-rating">
                <FontAwesomeIcon icon={faStar} />
                <span>{averageRating.toFixed(1)}</span>
              </div>
            )}
          </div>
        </Card.Body>
      </Card>
    </Link>
  );
};
