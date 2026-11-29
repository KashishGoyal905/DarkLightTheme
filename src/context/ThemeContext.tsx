import React, { createContext, useEffect, useMemo, useState } from "react";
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

    function setTheme(theme: currentTheme) {
        setCurrentTheme(theme);
    }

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

    const value = useMemo(() => ({ currentTheme, resolvedTheme, setTheme }), [currentTheme, resolvedTheme, setTheme]);
    return <ThemeContext.Provider value={value}>
        {children}
    </ThemeContext.Provider>
}