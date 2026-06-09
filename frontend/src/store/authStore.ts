import { create } from 'zustand';

export interface User {
  id: string | number;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  initAuth: () => void;
}

const decodeToken = (token: string): User | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    return {
      id: payload.id || payload.sub,
      name: payload.name || payload.username || '',
      email: payload.email || '',
      role: payload.role || '',
    };
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};

const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,

  login: (token, user) => {
    localStorage.setItem('token', token);
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null });
  },

  initAuth: () => {
    const token = localStorage.getItem('token');
    if (token) {
      const user = decodeToken(token);
      if (user) {
        set({ token, user });
      } else {
        localStorage.removeItem('token');
        set({ token: null, user: null });
      }
    }
  },
}));

export default useAuthStore;
