import { create } from "zustand";
import { UserRole } from "shared-types";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api/v1";

interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthState {
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  setAuth: (user: any, token: string) => void;
  clearAuth: () => void;
  updateAccessToken: (token: string) => void;
  updateUser: (user: Partial<UserProfile>) => void;
  initAuth: () => Promise<void>;
}

const getInitialUser = (): UserProfile | null => {
  try {
    const svUser = localStorage.getItem("sv_user");
    return svUser ? JSON.parse(svUser) : null;
  } catch {
    return null;
  }
};

const initialUser = getInitialUser();

export const useAuthStore = create<AuthState>((set) => ({
  user: initialUser,
  accessToken: null,
  isAuthenticated: false,
  isInitializing: !!initialUser,

  setAuth: (user, token) => {
    const filteredUser = {
      id: user.id || user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    localStorage.setItem("sv_user", JSON.stringify(filteredUser));
    set({ user: filteredUser, accessToken: token, isAuthenticated: true, isInitializing: false });
  },

  clearAuth: () => {
    localStorage.removeItem("sv_user");
    set({ user: null, accessToken: null, isAuthenticated: false, isInitializing: false });
  },

  updateAccessToken: (token) => {
    set({ accessToken: token, isAuthenticated: true, isInitializing: false });
  },

  updateUser: (updatedUser) => {
    set((state) => {
      if (!state.user) return { user: null };
      const newUser = { ...state.user, ...updatedUser };
      localStorage.setItem("sv_user", JSON.stringify(newUser));
      return { user: newUser };
    });
  },

  initAuth: async () => {
    const user = getInitialUser();
    if (!user) {
      set({ isInitializing: false });
      return;
    }
    set({ isInitializing: true });
    try {
      const refreshRes = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
        withCredentials: true
      });
      if (refreshRes.data?.success) {
        const newAccessToken = refreshRes.data.data.accessToken;
        set({ accessToken: newAccessToken, isAuthenticated: true, isInitializing: false });
      } else {
        throw new Error("Refresh token request failed");
      }
    } catch (err) {
      console.error("Silent authentication refresh failed:", err);
      localStorage.removeItem("sv_user");
      set({ user: null, accessToken: null, isAuthenticated: false, isInitializing: false });
    }
  }
}));
