import { create } from "zustand";

type AppState = {
  loggedIn: boolean;
  setLoggedIn: (loggedIn: boolean) => void;
};

export const useAppStore = create<AppState>()((set) => ({
  loggedIn: false,
  setLoggedIn: (loggedIn) => set({ loggedIn }),
}));
