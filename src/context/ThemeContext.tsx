import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import type { currentTheme, resolvedTheme, ThemeContextType } from "../types/theme";

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);


function getUserTheme(): currentTheme {
    let savedTheme = localStorage.getItem('theme');

    if (savedTheme == 'light' || savedTheme == 'dark' || savedTheme == 'system') {
        return savedTheme;
    }

    return 'system';
}

function getSystemTheme(): resolvedTheme {
    const prefersDark = window.matchMedia(
        '(prefers-color-scheme: dark)',
    ).matches;

    return prefersDark ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [currentTheme, setCurrentTheme] = useState(getUserTheme);
    const [systemTheme, setSystemTheme] = useState(getSystemTheme);

    const resolvedTheme: resolvedTheme = currentTheme === 'system' ? systemTheme : currentTheme;

    const setTheme = useCallback((theme: currentTheme) => {
        setCurrentTheme(theme);
    }, []);

    // persistence
    useEffect(() => {
        localStorage.setItem("theme", currentTheme);
    }, [currentTheme]);

    // Apply theme
    useEffect(() => {
        document.documentElement.setAttribute(
            'data-theme',
            resolvedTheme,
        );

        document.documentElement.style.colorScheme =
            resolvedTheme;
    }, [resolvedTheme]);


    // listen to os changes
    useEffect(() => {
        const mediaQuery = window.matchMedia(
            "(prefers-color-scheme: dark)"
        );

        const handleChange = (event: MediaQueryListEvent) => {
            setSystemTheme(event.matches ? "dark" : "light");
        };

        mediaQuery.addEventListener("change", handleChange);

        return () => {
            mediaQuery.removeEventListener("change", handleChange);
        };
    }, []);

    const value = useMemo(() => ({ currentTheme, resolvedTheme, setTheme }), [currentTheme, resolvedTheme, setTheme]);
    return <ThemeContext.Provider value={value}>
        {children}
    </ThemeContext.Provider>
}