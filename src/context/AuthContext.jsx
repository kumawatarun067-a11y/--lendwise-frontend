import React, { createContext, useContext, useEffect, useState } from "react";

import { authAPI } from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // CHECK EXISTING BACKEND SESSION
  const checkAuth = async () => {
    try {
      const data = await authAPI.getCurrentUser();

      // Supports both direct user and { user: ... } response
      const currentUser = data?.user ?? data;

      if (!currentUser || currentUser.authenticated === false) {
        setUser(null);
        return null;
      }

      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setUser(null);
      return null;
    }
  };

  // CHECK SESSION WHEN APPLICATION STARTS
  useEffect(() => {
    const initializeAuth = async () => {
      await checkAuth();
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // LOGIN
  const login = async (loginData) => {
    await authAPI.login(loginData);

    // Fetch actual logged-in user from backend
    const currentUser = await checkAuth();

    if (!currentUser) {
      throw new Error(
        "Login successful, but user session could not be verified.",
      );
    }

    return currentUser;
  };

  // LOGOUT
  const logout = async () => {
    try {
      await authAPI.logout();
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isLoggedIn: !!user,
    login,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// CUSTOM HOOK
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
