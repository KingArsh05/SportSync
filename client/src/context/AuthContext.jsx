import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from "react";
import axios from "axios";

const AuthContext = createContext(null);
const API_URL = import.meta.env.VITE_API_URL;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const profileRequestRef = useRef(null);
  const sessionVersionRef = useRef(0);

  // Fetch authenticated user profile
  const fetchUserProfile = useCallback(() => {
    if (profileRequestRef.current) {
      return profileRequestRef.current;
    }

    const sessionVersion = sessionVersionRef.current;

    setLoading(true);

    const request = (async () => {
      try {
        const { data: response } = await axios.get(`${API_URL}/user/profile`, {
          withCredentials: true,
        });

        if (sessionVersion !== sessionVersionRef.current) {
          return null;
        }

        if (!response.success) {
          setUser(null);
          return null;
        }

        const normalizedUser = {
          ...response.data,

          is_provisional:
            response.data.profile_details?.is_provisional ??
            response.data.is_provisional ??
            false,

          provisional_expires_at:
            response.data.profile_details?.provisional_expires_at ??
            response.data.provisional_expires_at ??
            null,

          is_profile_complete:
            response.data.is_profile_complete ??
            response.data.is_profile_completed ??
            response.data.is_athlete_profile_details_exists ??
            false,
        };

        setUser(normalizedUser);

        return normalizedUser;
      } catch (error) {
        console.error("Auth check failed:", error);

        if (sessionVersion === sessionVersionRef.current) {
          setUser(null);
        }

        return null;
      } finally {
        if (sessionVersion === sessionVersionRef.current) {
          profileRequestRef.current = null;
          setAuthChecked(true);
          setLoading(false);
        }
      }
    })();

    profileRequestRef.current = request;

    return request;
  }, []);

  // Check authentication
  const checkAuth = useCallback(async () => {
    if (profileRequestRef.current) {
      return profileRequestRef.current;
    }

    if (authChecked) {
      return user;
    }

    return fetchUserProfile();
  }, [authChecked, user, fetchUserProfile]);

  // Login
  const login = useCallback(
    async (credentials) => {
      const sessionVersion = ++sessionVersionRef.current;

      profileRequestRef.current = null;
      setLoading(true);

      try {
        const { data: response } = await axios.post(
          `${API_URL}/auth/login`,
          credentials,
          {
            withCredentials: true,
          },
        );

        if (
          sessionVersion === sessionVersionRef.current &&
          response.success &&
          response.message === "Login successful!"
        ) {
          await fetchUserProfile();
        }

        return response;
      } catch (error) {
        console.error("Login failed:", error);
        throw error;
      } finally {
        if (sessionVersion === sessionVersionRef.current) {
          setLoading(false);
        }
      }
    },
    [fetchUserProfile],
  );

  // Logout
  const logout = useCallback(async () => {
    const sessionVersion = ++sessionVersionRef.current;

    profileRequestRef.current = null;
    setLoading(true);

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
      if (sessionVersion === sessionVersionRef.current) {
        setUser(null);
        setAuthChecked(true);
        setLoading(false);
      }
    }
  }, []);

  // Refresh authenticated user profile
  const refreshUser = fetchUserProfile;

  // Update user information locally
  const updateUser = useCallback((userData) => {
    setUser((prev) => {
      if (!prev) return userData;

      return {
        ...prev,
        ...userData,
      };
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

    isProfileCompleted: Boolean(
      user?.is_profile_complete ??
      user?.is_profile_completed ??
      user?.is_athlete_profile_details_exists,
    ),

    isStudent: user?.role?.toLowerCase() === "student",

    isAdmin: user?.role?.toLowerCase() === "admin",

    isTeacher: user?.role?.toLowerCase() === "teacher",

    isManager: user?.role?.toLowerCase() === "manager",

    canAccessAdmin:
      user?.role?.toLowerCase() === "admin" ||
      user?.role?.toLowerCase() === "manager",

    canAccessTeacher:
      user?.role?.toLowerCase() === "teacher" ||
      user?.role?.toLowerCase() === "manager",

    canAccessManager: user?.role?.toLowerCase() === "manager",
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
