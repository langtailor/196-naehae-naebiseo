import { create } from "zustand";

type AppState = {
  loggedIn: boolean;
  demo: boolean;
  setLoggedIn: (loggedIn: boolean, demo?: boolean) => void;
};

export const useAppStore = create<AppState>()((set) => ({
  loggedIn: false,
  demo: false,
  setLoggedIn: (loggedIn, demo = false) => set({ loggedIn, demo }),
}));
