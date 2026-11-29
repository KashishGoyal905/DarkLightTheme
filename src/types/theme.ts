export type currentTheme = "light" | "dark" | "system";
export type resolvedTheme = "light" | "dark";

export interface ThemeContextType {
    currentTheme: currentTheme,
    resolvedTheme: resolvedTheme,
    setTheme: (theme: currentTheme) => void
}
