import { create } from 'zustand';
import { User as FirebaseUser } from 'firebase/auth';

export type UserStatus = 'pending' | 'approved' | 'rejected' | 'blocked';
export type UserRole = 'user' | 'admin';

export interface UserProfile {
  weight?: number;
  height?: number;
  age?: number;
  gender?: string;
  trainingLevel?: string;
  locationType?: string;
  timeAvailable?: number;
}

export interface Subscription {
  plan: 'free' | 'monthly' | 'quarterly' | 'yearly';
  status: 'active' | 'inactive' | 'past_due';
  expiresAt: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  goal: string;
  status: UserStatus;
  role: UserRole;
  createdAt: number;
  profile?: UserProfile;
  subscription?: Subscription;
}

interface AuthState {
  user: FirebaseUser | null;
  appUser: AppUser | null;
  isLoading: boolean;
  setUser: (user: FirebaseUser | null) => void;
  setAppUser: (appUser: AppUser | null) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  appUser: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setAppUser: (appUser) => set({ appUser }),
  setLoading: (isLoading) => set({ isLoading }),
}));
