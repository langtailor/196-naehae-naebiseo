import { create } from "zustand";

type AppState = {
  loggedIn: boolean;
  mailOpen: boolean;
  setLoggedIn: (loggedIn: boolean) => void;
  setMailOpen: (mailOpen: boolean) => void;
};

export const useAppStore = create<AppState>()((set) => ({
  loggedIn: false,
  mailOpen: false,
  setLoggedIn: (loggedIn) => set({ loggedIn }),
  setMailOpen: (mailOpen) => set({ mailOpen }),
}));
