import { Card, Col, Row } from "react-bootstrap";

export const GameCardSkeleton = () => (
  <Card className="game-card">
    <div className="skeleton" style={{ height: "300px" }} />
    <Card.Body>
      <div className="skeleton mb-2" style={{ height: "24px", width: "80%" }} />
      <div className="skeleton mb-3" style={{ height: "16px", width: "60%" }} />
      <div className="skeleton" style={{ height: "20px", width: "40%" }} />
    </Card.Body>
  </Card>
);

export const GameGridSkeleton = () => (
  <Row xs={1} sm={2} lg={3} xl={4} className="g-4">
    {[...Array(8)].map((_, i) => (
      <Col key={i}>
        <GameCardSkeleton />
      </Col>
    ))}
  </Row>
);
