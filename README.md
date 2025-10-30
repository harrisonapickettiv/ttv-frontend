# Tabletop Vault Frontend

A modern React application for board game e-commerce, built with TypeScript, Apollo Client, and React Bootstrap.

## About

Tabletop Vault Frontend showcases React best practices with type-safe GraphQL integration, responsive components, and comprehensive testing. A complete e-commerce UI with authentication, shopping cart, reviews, and admin management.

## Features

- Complete e-commerce UI for browsing and purchasing board games
- JWT authentication with protected routes
- Real-time shopping cart management
- User reviews and ratings system
- Order history and tracking
- Comprehensive admin dashboard (games, publishers, categories, mechanics, designers, users)
- Responsive layout optimized for mobile, tablet, and desktop
- GraphQL integration with Apollo Client

## Tech Stack

- **Framework:** React 19
- **Language:** TypeScript
- **Build Tool:** Vite 7
- **GraphQL Client:** Apollo Client 4
- **Routing:** React Router 7
- **UI Framework:** React Bootstrap 2 + Bootstrap 5
- **Styling:** Sass (SCSS)
- **Forms:** React Hook Form 7
- **Testing:** Vitest + Testing Library
- **Dev Tools:** ESLint, TypeScript ESLint

## Quick Start

### Prerequisites

- Node.js v20+
- Running instance of ttv-backend (GraphQL API)

### Installation

```bash
# Clone and install
git clone <repository-url>
cd ttv-frontend
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`.

## Development

### Key Commands

```bash
npm run dev              # Start dev server with hot reload
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Lint code with ESLint
npm run test             # Run tests in watch mode
npm run test:once        # Run tests once
npm run test:ui          # Open Vitest UI
npm run test:coverage    # Generate coverage report
```

### Project Structure

```
ttv-frontend/
├── public/                    # Static assets
├── src/
│   ├── main.tsx              # Application entry point
│   ├── App.tsx               # Root component with routing
│   ├── apollo/
│   │   ├── client.ts         # Apollo Client configuration
│   │   └── queries/          # GraphQL queries and mutations
│   ├── components/
│   │   ├── common/           # Shared components (Navbar, LoadingSkeleton, etc.)
│   │   ├── games/            # Game-related components (GameCard, GameGrid)
│   │   ├── cart/             # Shopping cart components
│   │   └── reviews/          # Review components
│   ├── pages/
│   │   ├── Home.tsx          # Landing page with hero section
│   │   ├── GamesPage.tsx     # Game browsing with search/filter
│   │   ├── GameDetailPage.tsx # Individual game details
│   │   ├── CartPage.tsx      # Shopping cart
│   │   ├── CheckoutPage.tsx  # Order checkout
│   │   ├── OrdersPage.tsx    # Order history
│   │   ├── LoginPage.tsx     # Authentication
│   │   ├── RegisterPage.tsx  # User registration
│   │   └── admin/            # Admin dashboard pages
│   ├── context/
│   │   ├── AuthProvider.tsx  # Authentication context
│   │   └── CartProvider.tsx  # Shopping cart context
│   ├── hooks/
│   │   ├── useAuth.ts        # Authentication hook
│   │   └── useCart.ts        # Cart management hook
│   ├── styles/
│   │   ├── variables.scss    # Brand colors, typography, spacing
│   │   └── main.scss         # Main stylesheet with component styles
│   └── test/                 # Unit tests
│       ├── utils.tsx         # Test utilities and helpers
│       └── mockData.ts       # Mock data factories
├── index.html
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript configuration
└── eslint.config.js          # ESLint configuration
```

## Testing

### Unit Tests

Vitest unit tests cover components, contexts, and pages with mocked GraphQL integration:

```bash
npm test              # Watch mode
npm run test:once     # Run once
npm run test:ui       # Interactive UI
npm run test:coverage # Coverage report
```

Located in `src/test/` covering authentication, cart management, game browsing, admin interfaces, and user interactions.

### API Integration

GraphQL integration with Apollo Client for queries, mutations, and real-time updates.

## Deployment

Static React application deployable to any hosting service:

- **Vercel:** Automatic deployments from GitHub
- **Netlify:** GitHub integration
- **AWS S3 + CloudFront:** Static website hosting
- **GitHub Pages:** Free hosting for public repositories

Set `VITE_GRAPHQL_URL` environment variable for production API endpoint.

## Related Projects

- **ttv-backend:** GraphQL API server

## License

MIT License - see [LICENSE](LICENSE) file.

## Author

**Harrison Alexander Pickett, IV**

Built to showcase modern React development, GraphQL integration, and polished UI/UX design for e-commerce applications.
