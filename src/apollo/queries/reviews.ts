import { gql } from "@apollo/client";

export const CREATE_REVIEW = gql`
  mutation CreateReview($input: CreateReviewInput!) {
    createReview(input: $input) {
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
  }
`;

export const UPDATE_REVIEW = gql`
  mutation UpdateReview($id: ID!, $input: UpdateReviewInput!) {
    updateReview(id: $id, input: $input) {
      id
      rating
      title
      comment
      updatedAt
    }
  }
`;

export const DELETE_REVIEW = gql`
  mutation DeleteReview($id: ID!) {
    deleteReview(id: $id)
  }
`;

export const GET_REVIEWS = gql`
  query GetReviews($gameId: ID) {
    reviews(gameId: $gameId) {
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
  }
`;

export const GET_MY_REVIEWS = gql`
  query GetMyReviews {
    myReviews {
      id
      rating
      title
      comment
      createdAt
      updatedAt
      game {
        id
        name
        imageUrl
      }
    }
  }
`;
