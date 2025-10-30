import { gql } from "@apollo/client";

export const GET_PUBLISHERS = gql`
  query GetPublishers {
    publishers {
      id
      name
      country
      website
      createdAt
      updatedAt
    }
  }
`;

export const GET_PUBLISHER = gql`
  query GetPublisher($id: ID!) {
    publisher(id: $id) {
      id
      name
      country
      website
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_PUBLISHER = gql`
  mutation CreatePublisher($input: CreatePublisherInput!) {
    createPublisher(input: $input) {
      id
      name
      country
      website
    }
  }
`;

export const UPDATE_PUBLISHER = gql`
  mutation UpdatePublisher($id: ID!, $input: UpdatePublisherInput!) {
    updatePublisher(id: $id, input: $input) {
      id
      name
      country
      website
    }
  }
`;

export const DELETE_PUBLISHER = gql`
  mutation DeletePublisher($id: ID!) {
    deletePublisher(id: $id)
  }
`;
