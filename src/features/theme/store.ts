import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";

type Theme = "light" | "dark";

type ThemeState = { theme: Theme; toggle: () => void };

const PersistedSchema = z.object({ theme: z.enum(["light", "dark"]) });

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "light",
      toggle: () => set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
    }),
    {
      name: "mediatheque-theme",
      partialize: (state) => ({ theme: state.theme }),
      merge: (persisted, current) => {
        const result = PersistedSchema.safeParse(persisted);
        return result.success ? { ...current, ...result.data } : current;
      },
    },
  ),
);
