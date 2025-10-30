import { gql } from "@apollo/client";

export const CREATE_ORDER = gql`
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      id
      orderNumber
      status
      totalAmount
      shippingName
      shippingAddress
      shippingCity
      shippingState
      shippingZip
      shippingCountry
      items {
        id
        quantity
        priceAtTime
        game {
          id
          name
          imageUrl
        }
      }
      createdAt
    }
  }
`;

export const GET_MY_ORDERS = gql`
  query GetMyOrders {
    myOrders {
      id
      orderNumber
      status
      totalAmount
      shippingName
      shippingAddress
      shippingCity
      shippingState
      shippingZip
      shippingCountry
      items {
        id
        quantity
        priceAtTime
        game {
          id
          name
          imageUrl
          publisher {
            id
            name
          }
        }
      }
      createdAt
      updatedAt
    }
  }
`;

export const GET_ORDER = gql`
  query GetOrder($id: ID!) {
    order(id: $id) {
      id
      orderNumber
      status
      totalAmount
      shippingName
      shippingAddress
      shippingCity
      shippingState
      shippingZip
      shippingCountry
      items {
        id
        quantity
        priceAtTime
        game {
          id
          name
          imageUrl
          publisher {
            id
            name
          }
        }
      }
      createdAt
      updatedAt
    }
  }
`;
