// store/userStore.js
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const useUserStore = create(
  persist(
    (set, get) => ({
      user: null,   // contient toutes les infos de l’utilisateur (nom, email, statut, etc.)
      token: null,

      // --- Actions ---
      setUser: (userData) => set({ user: userData }),
      setToken: (token) => set({ token }),
      logout: () => set({ user: null, token: null }),

      // --- Helpers (facilite l’accès au statut) ---
      getStatut: () => get().user?.statut ?? null,
    }),
    {
      name: "user-storage", // clé de stockage dans AsyncStorage
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

