import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Drink, SessionStats, calculateStats, Achievement, checkAchievements } from '../lib/metrics';

interface CompletedSession {
  id: string;
  startTime: number;
  endTime: number;
  drinks: Drink[];
  stats: SessionStats;
  achievements: Achievement[];
  chakhna: string[];
}

interface SessionState {
  isActive: boolean;
  startTime: number | null;
  drinks: Drink[];
  washroomTrips: number;
  burps: number;
  threwUp: boolean;
  stats: SessionStats;
  chakhna: string[];
  completedSessions: CompletedSession[];
  totalLifetimeDrinks: number;
  totalLifetimeSessions: number;
  
  startSession: () => void;
  endSession: () => CompletedSession;
  addDrink: (type: Drink['type'], name?: string) => void;
  incrementWashroom: () => void;
  incrementBurps: () => void;
  toggleThrewUp: () => void;
  addChakhna: (item: string) => void;
  removeChakhna: (item: string) => void;
  reset: () => void;
  deleteSession: (id: string) => void;
}

const initialStats: SessionStats = {
  totalDrinks: 0,
  beerCount: 0,
  whiskeyCount: 0,
  shotCount: 0,
  buzzPoints: 0,
  confidence: 0,
  stability: 100,
  washroomTrips: 0,
  burps: 0,
  threwUp: false,
  fastestDrink: null,
  avgPegPace: '--:--',
  chugPR: null,
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      isActive: false,
      startTime: null,
      drinks: [],
      washroomTrips: 0,
      burps: 0,
      threwUp: false,
      stats: { ...initialStats },
      chakhna: [],
      completedSessions: [],
      totalLifetimeDrinks: 0,
      totalLifetimeSessions: 0,

      startSession: () => set({ 
        isActive: true, 
        startTime: Date.now(),
        drinks: [],
        washroomTrips: 0,
        burps: 0,
        threwUp: false,
        chakhna: [],
        stats: { ...initialStats },
      }),

      endSession: () => {
        const state = get();
        
        const session: CompletedSession = {
          id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
          startTime: state.startTime || Date.now(),
          endTime: Date.now(),
          drinks: state.drinks,
          stats: state.stats,
          achievements: checkAchievements(state.stats),
          chakhna: state.chakhna,
        };
        
        set((s: SessionState) => ({
          isActive: false,
          completedSessions: [session, ...s.completedSessions].slice(0, 50),
          totalLifetimeDrinks: s.totalLifetimeDrinks + state.drinks.length,
          totalLifetimeSessions: s.totalLifetimeSessions + 1,
        }));
        
        return session;
      },

      addDrink: (type: Drink['type'], name?: string) => {
        const newDrink: Drink = {
          id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
          type,
          name: name || type.charAt(0).toUpperCase() + type.slice(1),
          timestamp: Date.now(),
        };
        
        set((state: SessionState) => {
          const newDrinks = [...state.drinks, newDrink];
          return {
            drinks: newDrinks,
            stats: calculateStats(newDrinks, state.washroomTrips, state.burps, state.threwUp, state.startTime),
          };
        });
      },

      incrementWashroom: () => set((state: SessionState) => {
        const newVal = state.washroomTrips + 1;
        return {
          washroomTrips: newVal,
          stats: calculateStats(state.drinks, newVal, state.burps, state.threwUp, state.startTime),
        };
      }),

      incrementBurps: () => set((state: SessionState) => {
        const newVal = state.burps + 1;
        return {
          burps: newVal,
          stats: calculateStats(state.drinks, state.washroomTrips, newVal, state.threwUp, state.startTime),
        };
      }),

      toggleThrewUp: () => set((state: SessionState) => {
        const newVal = !state.threwUp;
        return {
          threwUp: newVal,
          stats: calculateStats(state.drinks, state.washroomTrips, state.burps, newVal, state.startTime),
        };
      }),

      addChakhna: (item: string) => set((state: SessionState) => ({
        chakhna: [...state.chakhna, item],
      })),

      removeChakhna: (item: string) => set((state: SessionState) => ({
        chakhna: state.chakhna.filter((c: string) => c !== item),
      })),

      reset: () => set({
        isActive: false,
        startTime: null,
        drinks: [],
        washroomTrips: 0,
        burps: 0,
        threwUp: false,
        chakhna: [],
        stats: { ...initialStats },
      }),

      deleteSession: (id: string) => set((state: SessionState) => ({
        completedSessions: state.completedSessions.filter((s: CompletedSession) => s.id !== id),
      })),
    }),
    {
      name: 'drunkva-sessions',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state: SessionState) => ({
        completedSessions: state.completedSessions,
        totalLifetimeDrinks: state.totalLifetimeDrinks,
        totalLifetimeSessions: state.totalLifetimeSessions,
      }),
    }
  )
);
