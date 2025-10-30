import { gql } from "@apollo/client";

export const GET_MECHANICS = gql`
  query GetMechanics {
    mechanics {
      id
      name
      slug
      description
      createdAt
      updatedAt
    }
  }
`;

export const GET_MECHANIC = gql`
  query GetMechanic($id: ID!) {
    mechanic(id: $id) {
      id
      name
      slug
      description
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_MECHANIC = gql`
  mutation CreateMechanic($input: CreateMechanicInput!) {
    createMechanic(input: $input) {
      id
      name
      slug
      description
    }
  }
`;

export const UPDATE_MECHANIC = gql`
  mutation UpdateMechanic($id: ID!, $input: UpdateMechanicInput!) {
    updateMechanic(id: $id, input: $input) {
      id
      name
      slug
      description
    }
  }
`;

export const DELETE_MECHANIC = gql`
  mutation DeleteMechanic($id: ID!) {
    deleteMechanic(id: $id)
  }
`;
