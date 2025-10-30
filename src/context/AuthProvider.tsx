import React, { useState, useEffect } from "react";
import { useLazyQuery } from "@apollo/client/react";
import { GET_ME } from "@/apollo/queries/auth";
import { AuthContext } from "./AuthContext";
import type { User } from "./AuthContext";

interface MeQueryData {
  me: User;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );
  const [user, setUser] = useState<User | null>(null);
  const [getMe, { loading }] = useLazyQuery<MeQueryData>(GET_ME);

  useEffect(() => {
    if (token) {
      getMe()
        .then(({ data }) => {
          if (data?.me) {
            setUser(data.me);
          }
        })
        .catch((error) => {
          // Handle authentication errors (e.g., invalid token)
          console.error("Failed to fetch user:", error);
          // Optionally clear token if it's invalid
          // localStorage.removeItem("token");
          // setToken(null);
        });
    }
  }, [token, getMe]);

  const login = (newToken: string) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
