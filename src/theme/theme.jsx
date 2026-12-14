import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Moon, Sun } from "lucide-react";

const ThemeContext = createContext(null);
const THEME_COLOR = { light: "#f6f7f9", dark: "#181d26" };

const savedTheme = () => {
  const saved = localStorage.getItem("theme");
  return saved === "light" || saved === "dark" ? saved : null;
};
const systemQuery = () => window.matchMedia?.("(prefers-color-scheme: dark)");
const systemTheme = () => (systemQuery()?.matches ? "dark" : "light");

// Follows the device until the user picks a theme; the choice is remembered.
// index.html sets the same theme before the first paint.
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => savedTheme() || systemTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  }, [theme]);

  useEffect(() => {
    const query = systemQuery();
    const onChange = () => !savedTheme() && setTheme(systemTheme());
    query?.addEventListener("change", onChange);
    return () => query?.removeEventListener("change", onChange);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggle: () => {
        const next = theme === "dark" ? "light" : "dark";
        localStorage.setItem("theme", next);
        setTheme(next);
      },
    }),
    [theme]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const label = theme === "dark" ? "Use light theme" : "Use dark theme";
  const Icon = theme === "dark" ? Sun : Moon;
  return (
    <button type="button" className="icon-button" onClick={toggle} title={label} aria-label={label}>
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
