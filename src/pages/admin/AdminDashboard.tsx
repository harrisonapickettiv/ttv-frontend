import { useQuery } from "@apollo/client/react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGamepad,
  faBuilding,
  faTag,
  faCog,
  faPencilRuler,
  faShoppingBag,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { GET_GAMES } from "@/apollo/queries/games";
import { Loading } from "@/components/common/Loading";
import { gql } from "@apollo/client";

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

const GET_USERS = gql`
  query GetUsers {
    users {
      id
      email
    }
  }
`;

interface GamesData {
  games: Array<{ id: string }>;
}

interface PublishersData {
  publishers: Array<{ id: string }>;
}

interface CategoriesData {
  categories: Array<{ id: string }>;
}

interface MechanicsData {
  mechanics: Array<{ id: string }>;
}

interface DesignersData {
  designers: Array<{ id: string }>;
}

interface UsersData {
  users: Array<{ id: string }>;
}

export const AdminDashboard = () => {
  const { data: gamesData, loading: gamesLoading } = useQuery<GamesData>(GET_GAMES);
  const { data: publishersData, loading: publishersLoading } = useQuery<PublishersData>(GET_PUBLISHERS);
  const { data: categoriesData, loading: categoriesLoading } = useQuery<CategoriesData>(GET_CATEGORIES);
  const { data: mechanicsData, loading: mechanicsLoading } = useQuery<MechanicsData>(GET_MECHANICS);
  const { data: designersData, loading: designersLoading } = useQuery<DesignersData>(GET_DESIGNERS);
  const { data: usersData, loading: usersLoading } = useQuery<UsersData>(GET_USERS);

  if (gamesLoading || publishersLoading || categoriesLoading || mechanicsLoading || designersLoading || usersLoading) {
    return <Loading />;
  }

  const stats = [
    {
      title: "Games",
      count: gamesData?.games.length || 0,
      icon: faGamepad,
      color: "primary",
      link: "/admin/games",
    },
    {
      title: "Publishers",
      count: publishersData?.publishers.length || 0,
      icon: faBuilding,
      color: "success",
      link: "/admin/publishers",
    },
    {
      title: "Categories",
      count: categoriesData?.categories.length || 0,
      icon: faTag,
      color: "info",
      link: "/admin/categories",
    },
    {
      title: "Mechanics",
      count: mechanicsData?.mechanics.length || 0,
      icon: faCog,
      color: "warning",
      link: "/admin/mechanics",
    },
    {
      title: "Designers",
      count: designersData?.designers.length || 0,
      icon: faPencilRuler,
      color: "secondary",
      link: "/admin/designers",
    },
    {
      title: "Users",
      count: usersData?.users.length || 0,
      icon: faUsers,
      color: "danger",
      link: "/admin/users",
    },
  ];

  return (
    <Container>
      <div className="mb-4">
        <h1>Admin Dashboard</h1>
        <p className="text-muted">Manage your board game store</p>
      </div>

      <Row className="mb-4">
        {stats.map((stat) => (
          <Col key={stat.title} md={6} lg={4} className="mb-3">
            <Card className="h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <Card.Subtitle className="text-muted mb-2">
                      {stat.title}
                    </Card.Subtitle>
                    <h2 className="mb-0">{stat.count}</h2>
                  </div>
                  <div
                    className={`bg-${stat.color} text-white rounded p-3`}
                    style={{ fontSize: "1.5rem" }}
                  >
                    <FontAwesomeIcon icon={stat.icon} />
                  </div>
                </div>
                <Link to={stat.link} style={{ textDecoration: 'none' }}>
                  <Button
                    variant={`outline-${stat.color}`}
                    size="sm"
                    className="w-100"
                  >
                    Manage {stat.title}
                  </Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row>
        <Col lg={6}>
          <Card>
            <Card.Body>
              <Card.Title className="mb-3">Quick Actions</Card.Title>
              <div className="d-grid gap-2">
                <Link to="/admin/games/new" style={{ textDecoration: 'none' }}>
                  <Button
                    variant="primary"
                    className="w-100"
                  >
                    <FontAwesomeIcon icon={faGamepad} className="me-2" />
                    Add New Game
                  </Button>
                </Link>
                <Link to="/admin/publishers/new" style={{ textDecoration: 'none' }}>
                  <Button
                    variant="success"
                    className="w-100"
                  >
                    <FontAwesomeIcon icon={faBuilding} className="me-2" />
                    Add New Publisher
                  </Button>
                </Link>
                <Link to="/admin/categories/new" style={{ textDecoration: 'none' }}>
                  <Button
                    variant="info"
                    className="w-100"
                  >
                    <FontAwesomeIcon icon={faTag} className="me-2" />
                    Add New Category
                  </Button>
                </Link>
                <Link to="/admin/designers/new" style={{ textDecoration: 'none' }}>
                  <Button
                    variant="secondary"
                    className="w-100"
                  >
                    <FontAwesomeIcon icon={faPencilRuler} className="me-2" />
                    Add New Designer
                  </Button>
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card>
            <Card.Body>
              <Card.Title className="mb-3">
                <FontAwesomeIcon icon={faShoppingBag} className="me-2" />
                Recent Activity
              </Card.Title>
              <p className="text-muted">
                Order management and analytics coming soon...
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};
