import { Container } from "react-bootstrap";

export const Footer = () => {
  return (
    <footer className="bg-dark text-light mt-5 py-4">
      <Container>
        <div className="row">
          <div className="col-md-6">
            <h5>Tabletop Vault</h5>
            <p className="text-muted">Your premier board game marketplace.</p>
          </div>
          <div className="col-md-6 text-md-end">
            <p className="text-muted mb-0">
              © {new Date().getFullYear()} Tabletop Vault. All rights reserved.
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
};
