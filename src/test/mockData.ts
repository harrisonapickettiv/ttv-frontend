import type { User } from "@/context/AuthContext";
import type { CartItem, Cart } from "@/context/CartContext";

// Mock Users
export const mockRegularUser: User = {
  id: "user-1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  role: "USER",
};

export const mockAdminUser: User = {
  id: "admin-1",
  firstName: "Admin",
  lastName: "User",
  email: "admin@example.com",
  role: "ADMIN",
};

// Mock Games
export const mockGame1 = {
  id: "game-1",
  name: "Catan",
  slug: "catan",
  description: "Trade, build, settle",
  price: 44.99,
  stock: 10,
  imageUrl: "https://example.com/catan.jpg",
  minPlayers: 3,
  maxPlayers: 4,
  minPlaytime: 60,
  maxPlaytime: 120,
  minAge: 10,
  publisher: {
    id: "pub-1",
    name: "Catan Studio",
  },
  categories: [
    { id: "cat-1", name: "Strategy" },
  ],
  mechanics: [
    { id: "mech-1", name: "Trading" },
  ],
  designers: [
    { id: "des-1", name: "Klaus Teuber" },
  ],
};

export const mockGame2 = {
  id: "game-2",
  name: "Ticket to Ride",
  slug: "ticket-to-ride",
  description: "Cross-country train adventure",
  price: 54.99,
  stock: 5,
  imageUrl: "https://example.com/ticket.jpg",
  minPlayers: 2,
  maxPlayers: 5,
  minPlaytime: 30,
  maxPlaytime: 60,
  minAge: 8,
  publisher: {
    id: "pub-2",
    name: "Days of Wonder",
  },
  categories: [
    { id: "cat-1", name: "Strategy" },
  ],
  mechanics: [
    { id: "mech-2", name: "Set Collection" },
  ],
  designers: [
    { id: "des-2", name: "Alan R. Moon" },
  ],
};

export const mockGame3 = {
  id: "game-3",
  name: "Pandemic",
  slug: "pandemic",
  description: "Save humanity from diseases",
  price: 39.99,
  stock: 0,
  imageUrl: "https://example.com/pandemic.jpg",
  minPlayers: 2,
  maxPlayers: 4,
  minPlaytime: 45,
  maxPlaytime: 60,
  minAge: 8,
  publisher: {
    id: "pub-3",
    name: "Z-Man Games",
  },
  categories: [
    { id: "cat-2", name: "Cooperative" },
  ],
  mechanics: [
    { id: "mech-3", name: "Hand Management" },
  ],
  designers: [
    { id: "des-3", name: "Matt Leacock" },
  ],
};

// Mock Cart Items
export const mockCartItem1: CartItem = {
  id: "cart-item-1",
  quantity: 2,
  game: {
    id: "game-1",
    name: "Catan",
    price: 44.99,
    stock: 10,
    imageUrl: "https://example.com/catan.jpg",
    publisher: {
      id: "pub-1",
      name: "Catan Studio",
    },
  },
};

export const mockCartItem2: CartItem = {
  id: "cart-item-2",
  quantity: 1,
  game: {
    id: "game-2",
    name: "Ticket to Ride",
    price: 54.99,
    stock: 5,
    imageUrl: "https://example.com/ticket.jpg",
    publisher: {
      id: "pub-2",
      name: "Days of Wonder",
    },
  },
};

// Mock Cart
export const mockCart: Cart = {
  id: "cart-1",
  items: [mockCartItem1, mockCartItem2],
};

export const mockEmptyCart: Cart = {
  id: "cart-1",
  items: [],
};

// Mock Orders
export const mockOrder1 = {
  id: "order-1",
  orderNumber: "ORD-001",
  status: "PENDING",
  total: 144.97,
  createdAt: "2025-01-15T10:00:00Z",
  items: [
    {
      id: "order-item-1",
      quantity: 2,
      price: 44.99,
      game: mockGame1,
    },
    {
      id: "order-item-2",
      quantity: 1,
      price: 54.99,
      game: mockGame2,
    },
  ],
  shippingAddress: {
    street: "123 Main St",
    city: "Anytown",
    state: "CA",
    zipCode: "12345",
    country: "USA",
  },
};

export const mockOrder2 = {
  id: "order-2",
  orderNumber: "ORD-002",
  status: "SHIPPED",
  total: 39.99,
  createdAt: "2025-01-10T14:30:00Z",
  items: [
    {
      id: "order-item-3",
      quantity: 1,
      price: 39.99,
      game: mockGame3,
    },
  ],
  shippingAddress: {
    street: "456 Oak Ave",
    city: "Springfield",
    state: "NY",
    zipCode: "67890",
    country: "USA",
  },
};

// Mock Reviews
export const mockReview1 = {
  id: "review-1",
  rating: 5,
  comment: "Excellent game! Highly recommended.",
  createdAt: "2025-01-14T09:00:00Z",
  user: mockRegularUser,
  game: mockGame1,
};

export const mockReview2 = {
  id: "review-2",
  rating: 4,
  comment: "Great family game, easy to learn.",
  createdAt: "2025-01-13T15:30:00Z",
  user: {
    id: "user-2",
    firstName: "Jane",
    lastName: "Smith",
    email: "jane@example.com",
    role: "USER",
  },
  game: mockGame2,
};

// Mock Publishers
export const mockPublisher1 = {
  id: "pub-1",
  name: "Catan Studio",
  slug: "catan-studio",
};

export const mockPublisher2 = {
  id: "pub-2",
  name: "Days of Wonder",
  slug: "days-of-wonder",
};

// Mock Categories
export const mockCategory1 = {
  id: "cat-1",
  name: "Strategy",
  slug: "strategy",
};

export const mockCategory2 = {
  id: "cat-2",
  name: "Cooperative",
  slug: "cooperative",
};

// Mock Mechanics
export const mockMechanic1 = {
  id: "mech-1",
  name: "Trading",
  slug: "trading",
};

export const mockMechanic2 = {
  id: "mech-2",
  name: "Set Collection",
  slug: "set-collection",
};

// Mock Designers
export const mockDesigner1 = {
  id: "des-1",
  name: "Klaus Teuber",
  slug: "klaus-teuber",
};

export const mockDesigner2 = {
  id: "des-2",
  name: "Alan R. Moon",
  slug: "alan-r-moon",
};

// Factory functions for creating custom mock data
export const createMockUser = (overrides: Partial<User> = {}): User => ({
  ...mockRegularUser,
  ...overrides,
});

export const createMockGame = (overrides: Partial<typeof mockGame1> = {}) => ({
  ...mockGame1,
  ...overrides,
});

export const createMockCartItem = (
  overrides: Partial<CartItem> = {}
): CartItem => ({
  ...mockCartItem1,
  ...overrides,
});

export const createMockCart = (overrides: Partial<Cart> = {}): Cart => ({
  ...mockCart,
  ...overrides,
});
