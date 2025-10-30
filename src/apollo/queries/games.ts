import { gql } from "@apollo/client";

export const GET_GAMES = gql`
  query GetGames {
    games {
      id
      name
      description
      minPlayers
      maxPlayers
      playtime
      price
      stock
      imageUrl
      averageRating
      reviewCount
      publisher {
        id
        name
      }
      categories {
        id
        name
        slug
      }
    }
  }
`;

export const GET_GAME = gql`
  query GetGame($id: ID!) {
    game(id: $id) {
      id
      name
      description
      minPlayers
      maxPlayers
      playtime
      price
      stock
      imageUrl
      averageRating
      reviewCount
      publisher {
        id
        name
        country
        website
      }
      categories {
        id
        name
        slug
        description
      }
      mechanics {
        id
        name
        slug
        description
      }
      designers {
        id
        name
        bio
        website
      }
      reviews {
        id
        rating
        title
        comment
        createdAt
        user {
          id
          firstName
          lastName
        }
      }
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_GAME = gql`
  mutation CreateGame($input: CreateGameInput!) {
    createGame(input: $input) {
      id
      name
      description
      minPlayers
      maxPlayers
      playtime
      price
      stock
      imageUrl
    }
  }
`;

export const UPDATE_GAME = gql`
  mutation UpdateGame($id: ID!, $input: UpdateGameInput!) {
    updateGame(id: $id, input: $input) {
      id
      name
      description
      minPlayers
      maxPlayers
      playtime
      price
      stock
      imageUrl
    }
  }
`;

export const DELETE_GAME = gql`
  mutation DeleteGame($id: ID!) {
    deleteGame(id: $id)
  }
`;
