import { gql } from "@apollo/client";

export const GET_DESIGNERS = gql`
  query GetDesigners {
    designers {
      id
      name
      bio
      website
      createdAt
      updatedAt
    }
  }
`;

export const GET_DESIGNER = gql`
  query GetDesigner($id: ID!) {
    designer(id: $id) {
      id
      name
      bio
      website
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_DESIGNER = gql`
  mutation CreateDesigner($input: CreateDesignerInput!) {
    createDesigner(input: $input) {
      id
      name
      bio
      website
    }
  }
`;

export const UPDATE_DESIGNER = gql`
  mutation UpdateDesigner($id: ID!, $input: UpdateDesignerInput!) {
    updateDesigner(id: $id, input: $input) {
      id
      name
      bio
      website
    }
  }
`;

export const DELETE_DESIGNER = gql`
  mutation DeleteDesigner($id: ID!) {
    deleteDesigner(id: $id)
  }
`;
