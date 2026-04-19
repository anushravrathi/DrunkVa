import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserProfile {
  name: string;
  username: string;
  emoji: string;
}

interface UserStore {
  profile: UserProfile;
  isRegistered: boolean;
  register: (profile: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  logout: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      profile: {
        name: '',
        username: '',
        emoji: '🍺',
      },
      isRegistered: false,

      register: (profile) => set({
        profile,
        isRegistered: true,
      }),

      updateProfile: (updates) => set((state) => ({
        profile: { ...state.profile, ...updates },
      })),

      logout: () => set({
        profile: {
          name: '',
          username: '',
          emoji: '🍺',
        },
        isRegistered: false,
      }),
    }),
    {
      name: 'drunkva-user',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
