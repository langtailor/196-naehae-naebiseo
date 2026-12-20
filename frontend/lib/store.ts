import { create } from "zustand";

export type Session = { role: "student" | "admin" };

type AppState = {
  role: Session["role"] | null;
  setRole: (role: AppState["role"]) => void;
};

export const useAppStore = create<AppState>()((set) => ({
  role: null,
  setRole: (role) => set({ role }),
}));
