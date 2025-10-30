import { createContext } from "react";

export interface CartItem {
  id: string;
  quantity: number;
  game: {
    id: string;
    name: string;
    price: number;
    stock: number;
    imageUrl: string | null;
    publisher: {
      id: string;
      name: string;
    };
  };
}

export interface Cart {
  id: string;
  items: CartItem[];
}

export interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  itemCount: number;
  totalPrice: number;
  addToCart: (gameId: string, quantity: number) => Promise<void>;
  updateCartItem: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refetchCart: () => Promise<void>;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);
