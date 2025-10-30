import React, { useMemo } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import {
  GET_MY_CART,
  ADD_TO_CART,
  UPDATE_CART_ITEM,
  REMOVE_FROM_CART,
  CLEAR_CART,
} from "@/apollo/queries/cart";
import { CartContext } from "./CartContext";
import type { Cart } from "./CartContext";
import { useAuth } from "@/hooks/useAuth";

interface GetMyCartData {
  myCart: Cart | null;
}

interface AddToCartData {
  addToCart: Cart;
}

interface AddToCartVariables {
  input: {
    gameId: string;
    quantity: number;
  };
}

interface UpdateCartItemData {
  updateCartItem: Cart;
}

interface UpdateCartItemVariables {
  input: {
    cartItemId: string;
    quantity: number;
  };
}

interface RemoveFromCartData {
  removeFromCart: Cart;
}

interface RemoveFromCartVariables {
  cartItemId: string;
}

interface ClearCartData {
  clearCart: boolean;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();

  const { data, loading, refetch } = useQuery<GetMyCartData>(GET_MY_CART, {
    skip: !user, // Don't fetch cart if user is not logged in
    fetchPolicy: "cache-and-network",
  });

  const [addToCartMutation] = useMutation<AddToCartData, AddToCartVariables>(
    ADD_TO_CART
  );

  const [updateCartItemMutation] = useMutation<
    UpdateCartItemData,
    UpdateCartItemVariables
  >(UPDATE_CART_ITEM);

  const [removeFromCartMutation] = useMutation<
    RemoveFromCartData,
    RemoveFromCartVariables
  >(REMOVE_FROM_CART);

  const [clearCartMutation] = useMutation<ClearCartData>(CLEAR_CART);

  const cart = data?.myCart || null;

  const itemCount = useMemo(() => {
    if (!cart) return 0;
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const totalPrice = useMemo(() => {
    if (!cart) return 0;
    return cart.items.reduce(
      (total, item) => total + item.game.price * item.quantity,
      0
    );
  }, [cart]);

  const addToCart = async (gameId: string, quantity: number) => {
    await addToCartMutation({
      variables: {
        input: { gameId, quantity },
      },
      refetchQueries: [{ query: GET_MY_CART }],
    });
  };

  const updateCartItem = async (cartItemId: string, quantity: number) => {
    await updateCartItemMutation({
      variables: {
        input: { cartItemId, quantity },
      },
      refetchQueries: [{ query: GET_MY_CART }],
    });
  };

  const removeFromCart = async (cartItemId: string) => {
    await removeFromCartMutation({
      variables: { cartItemId },
      refetchQueries: [{ query: GET_MY_CART }],
    });
  };

  const clearCart = async () => {
    await clearCartMutation({
      refetchQueries: [{ query: GET_MY_CART }],
    });
  };

  const refetchCart = async () => {
    await refetch();
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        totalPrice,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        refetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
