import { Link } from "react-router-dom";
import { Navbar, Nav, Container, Badge } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingCart,
  faUser,
  faSignOutAlt,
  faUserShield,
  faUserCircle,
  faDiceD20,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

export const AppNavbar = () => {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();

  return (
    <Navbar expand="lg" className="navbar">
      <Container>
        <Navbar.Brand as={Link} to="/">
          <FontAwesomeIcon icon={faDiceD20} />
          <span>Tabletop Vault</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbar-nav" />
        <Navbar.Collapse id="navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link as={Link} to="/games">
              Games
            </Nav.Link>

            <Nav.Link as={Link} to="/cart" className="position-relative">
              <FontAwesomeIcon icon={faShoppingCart} />
              {itemCount > 0 && (
                <Badge
                  bg="warning"
                  text="dark"
                  className="position-absolute top-0 start-100 translate-middle"
                  style={{ fontSize: "0.7rem" }}
                >
                  {itemCount}
                </Badge>
              )}
            </Nav.Link>

            {user ? (
              <>
                <Nav.Link as={Link} to="/dashboard" title="My Account">
                  <FontAwesomeIcon icon={faUserCircle} />
                  <span className="ms-2 d-none d-lg-inline">Account</span>
                </Nav.Link>

                {user.role === "ADMIN" && (
                  <Nav.Link as={Link} to="/admin">
                    <FontAwesomeIcon icon={faUserShield} />
                    <span className="ms-2">Admin</span>
                  </Nav.Link>
                )}

                <Nav.Link onClick={logout}>
                  <FontAwesomeIcon icon={faSignOutAlt} />
                  <span className="ms-2 d-none d-lg-inline">Logout</span>
                </Nav.Link>
              </>
            ) : (
              <Nav.Link as={Link} to="/login">
                <FontAwesomeIcon icon={faUser} />
                <span className="ms-2">Login</span>
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};
