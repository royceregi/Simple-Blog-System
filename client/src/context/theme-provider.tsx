import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  ThemeContext,
  type ThemeContextValue,
} from "@/context/theme-context";
import {
  applyThemeClass,
  getStoredTheme,
  resolveTheme,
  setStoredTheme,
} from "@/lib/theme-storage";

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState(() => getStoredTheme() ?? "system");
  const [systemPreference, setSystemPreference] = useState<"light" | "dark">(
    () => resolveTheme("system"),
  );

  const resolvedTheme = theme === "system" ? systemPreference : theme;

  const setTheme = useCallback<ThemeContextValue["setTheme"]>((nextTheme) => {
    setThemeState(nextTheme);
    setStoredTheme(nextTheme);
    applyThemeClass(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme, systemPreference]);

  useEffect(() => {
    if (theme !== "system") {
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = () => {
      setSystemPreference(media.matches ? "dark" : "light");
    };

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
