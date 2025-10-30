import { gql } from "@apollo/client";

export const GET_MY_CART = gql`
  query GetMyCart {
    myCart {
      id
      items {
        id
        quantity
        game {
          id
          name
          price
          stock
          imageUrl
          publisher {
            id
            name
          }
        }
      }
    }
  }
`;

export const ADD_TO_CART = gql`
  mutation AddToCart($input: AddToCartInput!) {
    addToCart(input: $input) {
      id
      items {
        id
        quantity
        game {
          id
          name
          price
          stock
          imageUrl
          publisher {
            id
            name
          }
        }
      }
    }
  }
`;

export const UPDATE_CART_ITEM = gql`
  mutation UpdateCartItem($input: UpdateCartItemInput!) {
    updateCartItem(input: $input) {
      id
      items {
        id
        quantity
        game {
          id
          name
          price
          stock
          imageUrl
          publisher {
            id
            name
          }
        }
      }
    }
  }
`;

export const REMOVE_FROM_CART = gql`
  mutation RemoveFromCart($cartItemId: ID!) {
    removeFromCart(cartItemId: $cartItemId) {
      id
      items {
        id
        quantity
        game {
          id
          name
          price
          stock
          imageUrl
          publisher {
            id
            name
          }
        }
      }
    }
  }
`;

export const CLEAR_CART = gql`
  mutation ClearCart {
    clearCart
  }
`;
