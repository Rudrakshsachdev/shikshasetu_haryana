import React, { createContext, useContext, useState, useEffect } from "react";
import { getStoredUser, clearSession } from "../utils/auth";
import { loginUser, logoutUser, registerUser, fetchProfile } from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize state from local storage on mount
    const storedUser = getStoredUser();
    if (storedUser) {
      setUser(storedUser);
      // Fetch fresh profile from backend to sync latest user/college details
      fetchProfile()
        .then((freshUser) => {
          setUser(freshUser);
          localStorage.setItem("user", JSON.stringify(freshUser));
        })
        .catch((err) => {
          console.error("Failed to sync fresh user profile:", err);
        });
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    if (data.access && data.refresh) {
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
    }
    setUser(data.user);
    localStorage.setItem("user", JSON.stringify(data.user));
    return data.user;
  };

  const register = async (userData) => {
    const data = await registerUser(userData);
    if (data.access && data.refresh) {
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
    }
    setUser(data.user);
    localStorage.setItem("user", JSON.stringify(data.user));
    return data.user;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout failed on server, but clearing local session", error);
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      setUser(null);
      clearSession();
    }
  };

  const updateProfile = async () => {
    try {
      const freshUser = await fetchProfile();
      setUser(freshUser);
      localStorage.setItem("user", JSON.stringify(freshUser));
      return freshUser;
    } catch (err) {
      console.error("Failed to sync fresh user profile:", err);
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    updateProfile,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
