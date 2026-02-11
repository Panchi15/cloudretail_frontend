// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import axiosClient from "@/api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null); // { id, full_name, email, role }
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Load token + user from localStorage on first mount
  useEffect(() => {
    const storedToken = localStorage.getItem("cloudretail_token");
    const storedUserRaw = localStorage.getItem("cloudretail_user");

    if (storedToken) {
      setToken(storedToken);
    }

    if (storedUserRaw) {
      try {
        const parsedUser = JSON.parse(storedUserRaw);
        setUser(parsedUser);
      } catch (e) {
        console.error("Failed to parse stored user:", e);
        localStorage.removeItem("cloudretail_user");
      }
    }

    setIsAuthLoading(false);
  }, []);

  const login = async (email, password) => {
    setIsAuthLoading(true);
    try {
      // 1) Login -> get access_token
      const loginRes = await axiosClient.post("/api/auth/login", {
        email,
        password,
      });

      const accessToken = loginRes?.data?.access_token;

      if (!accessToken) {
        throw new Error("Login response did not contain access_token");
      }

      // Save token in state + localStorage
      setToken(accessToken);
      localStorage.setItem("cloudretail_token", accessToken);

      // 2) Fetch current user details using the fresh token explicitly
      const meRes = await axiosClient.get("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const userData = meRes.data; // { id, full_name, email, role }

      setUser(userData);
      localStorage.setItem("cloudretail_user", JSON.stringify(userData));

      return userData;
    } catch (error) {
      // Clean up token/user on failed login
      setToken(null);
      setUser(null);
      localStorage.removeItem("cloudretail_token");
      localStorage.removeItem("cloudretail_user");

      // Bubble up the error so the page can display the message
      throw error;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const register = async (fullName, email, password) => {
    setIsAuthLoading(true);
    try {
      const res = await axiosClient.post("/api/auth/register", {
        full_name: fullName,
        email,
        password,
      });

      // We do NOT auto-login here; caller can redirect to /login on success
      return res.data;
    } catch (error) {
      throw error;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("cloudretail_token");
    localStorage.removeItem("cloudretail_user");
  };

  const value = {
    token,
    user,
    isAuthLoading,
    isAuthenticated: !!token && !!user,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
