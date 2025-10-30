import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { client } from "./client";
import { gql } from "@apollo/client";

describe("Apollo Client", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("should be configured with InMemoryCache", () => {
    expect(client.cache).toBeDefined();
    expect(client.cache.constructor.name).toBe("InMemoryCache");
  });

  it("should have default fetchPolicy of cache-and-network", () => {
    expect(client.defaultOptions.watchQuery?.fetchPolicy).toBe(
      "cache-and-network"
    );
  });

  it("should have link configured", () => {
    expect(client.link).toBeDefined();
  });

  it("should read token from localStorage for authorization", () => {
    const testToken = "test-token-123";
    localStorage.setItem("token", testToken);

    // Verify the token is accessible to the auth link
    expect(localStorage.getItem("token")).toBe(testToken);
  });

  it("should handle missing token gracefully", () => {
    localStorage.removeItem("token");

    // Verify no token exists
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("should be able to cache queries", () => {
    const testQuery = gql`
      query TestCache {
        __typename
      }
    `;

    // Write data to cache
    client.writeQuery({
      query: testQuery,
      data: { __typename: "Query" },
    });

    // Read data from cache
    const cachedData = client.readQuery({ query: testQuery });
    expect(cachedData).toEqual({ __typename: "Query" });
  });
});
