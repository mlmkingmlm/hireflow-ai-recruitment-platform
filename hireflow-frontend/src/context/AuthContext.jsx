
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [authLoading, setAuthLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  const login = async (credentials) => {
    const response = await authService.login(credentials);

    // Expected backend response: { success, token, user }
    const accessToken = response.token || response.data?.token;

    if (!accessToken) {
      throw new Error("Login response does not contain an authentication token.");
    }

    localStorage.setItem("token", accessToken);
    setToken(accessToken);

    const loggedInUser = response.user || response.data?.user || null;
    setUser(loggedInUser);

    return response;
  };

  const register = async (userData) => {
    return await authService.register(userData);
  };

  const loadProfile = useCallback(async () => {
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }

    try {
      const response = await authService.getProfile();
      const profile = response.user || response.data?.user || response.data;

      setUser(profile);
    } catch (error) {
      console.error("Profile verification failed:", error);
      logout();
    } finally {
      setAuthLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const value = {
    user,
    token,
    authLoading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
