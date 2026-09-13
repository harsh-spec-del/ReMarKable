'use client';

import { create } from 'zustand';
import { api } from '@/lib/api';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email, password) => {
    const res = await api.login(email, password);
    set({ user: res.data.user, isAuthenticated: true });
    // Fetch full user data including profiles
    try {
      const me = await api.getMe();
      set({ user: me.data.user });
    } catch {
      // Keep the basic user from login if fetchUser fails
    }
  },

  register: async (data) => {
    const res = await api.register(data);
    set({ user: res.data.user, isAuthenticated: true });
    // Fetch full user data including profiles
    try {
      const me = await api.getMe();
      set({ user: me.data.user });
    } catch {
      // Keep the basic user from register if fetchUser fails
    }
  },

  logout: async () => {
    await api.logout();
    set({ user: null, isAuthenticated: false });
  },

  fetchUser: async () => {
    try {
      const res = await api.getMe();
      set({ user: res.data.user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  setUser: (user) => set({ user, isAuthenticated: !!user }),
}));
