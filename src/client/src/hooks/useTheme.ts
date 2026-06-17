import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type TTheme = "light" | "dark";

/** Persist key — must match the anti-flash script in `__root.tsx`. */
export const THEME_STORAGE_KEY = "govt-portal-theme";

/** The OS colour-scheme preference, used as the default before anything is set. */
function systemTheme(): TTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** Reflect the active theme onto <html> so HeroUI's `.dark` styles apply. */
function applyTheme(theme: TTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

type ThemeStore = {
  theme: TTheme;
  setTheme: (theme: TTheme) => void;
  toggleTheme: () => void;
};

export const useTheme = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: systemTheme(),
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      toggleTheme: () =>
        get().setTheme(get().theme === "dark" ? "light" : "dark"),
    }),
    {
      name: THEME_STORAGE_KEY,
      // Guard for SSR — localStorage doesn't exist on the server.
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? window.localStorage
          : (undefined as unknown as Storage),
      ),
      // Re-apply the class once the persisted value is read on the client.
      onRehydrateStorage: () => (state) => {
        if (state) applyTheme(state.theme);
      },
    },
  ),
);
