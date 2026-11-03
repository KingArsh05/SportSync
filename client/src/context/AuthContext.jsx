import { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;

  const fetchUserProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/user/profile`, {
        withCredentials: true,
      });

      if (response.data?.success && response.data?.data) {
        setUser(response.data.data);
        setAuthChecked(true);
        return response.data.data;
      } else {
        setUser(null);
        setAuthChecked(true);
        return null;
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      setUser(null);
      setAuthChecked(true);
      return null;
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  const checkAuth = useCallback(async () => {
    if (authChecked && user) return user;
    return await fetchUserProfile();
  }, [authChecked, user, fetchUserProfile]);

  const login = useCallback(
    async (credentials) => {
      try {
        setLoading(true);
        const { data: response } = await axios.post(
          `${API_URL}/auth/login`,
          credentials,
          {
            withCredentials: true,
          },
        );

        if (response.success && response.message === "Login successful!") {
          await fetchUserProfile();
        }

        return response;
      } catch (error) {
        console.error("Login failed:", error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [API_URL, fetchUserProfile],
  );

  const logout = useCallback(async () => {
    try {
      await axios.post(
        `${API_URL}/auth/logout`,
        {},
        {
          withCredentials: true,
        },
      );
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setUser(null);
      setAuthChecked(true);
    }
  }, [API_URL]);

  const refreshUser = useCallback(async () => {
    setAuthChecked(false);
    return checkAuth();
  }, [checkAuth]);

  const updateUser = useCallback((userData) => {
    setUser((prev) => {
      if (!prev) return userData;
      return { ...prev, ...userData };
    });
  }, []);

  const value = {
    user,
    setUser,
    updateUser,
    loading,
    authChecked,
    checkAuth,
    login,
    logout,
    refreshUser,
    isAuthenticated: !!user,
    isStudent: user?.role === "Student",
    isAdmin: user?.role === "Admin",
    isTeacher: user?.role === "Teacher",
    isManager: user?.role === "Manager",
    canAccessAdmin: user?.role === "Admin" || user?.role === "Manager",
    canAccessTeacher: user?.role === "Teacher" || user?.role === "Manager",
    canAccessManager: user?.role === "Manager",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
