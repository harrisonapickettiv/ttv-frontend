import { Container, Row, Col, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export const HeroSection = () => {
  return (
    <section className="hero-section">
      <Container>
        <Row className="align-items-center">
          <Col lg={7} className="hero-content">
            <h1 className="mb-4">Discover Your Next Adventure</h1>
            <p className="lead mb-4">
              Explore our curated collection of premium board games. From
              strategic epics to party favorites, find the perfect game for your
              tabletop.
            </p>
            <div className="d-flex gap-3">
              <Link to="/games">
                <Button
                  variant="light"
                  size="lg"
                  className="btn-add-to-cart"
                >
                  Browse Games
                  <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
                </Button>
              </Link>
              <Link to="/games?featured=true">
                <Button
                  variant="outline-light"
                  size="lg"
                >
                  Featured Titles
                </Button>
              </Link>
            </div>
          </Col>
          <Col lg={5} className="d-none d-lg-block">
            {/* Optional: Add hero image or illustration */}
          </Col>
        </Row>
      </Container>
    </section>
  );
};
