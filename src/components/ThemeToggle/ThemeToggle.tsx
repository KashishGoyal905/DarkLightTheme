import useTheme from "../../hooks/useTheme"

export default function ThemeToggle() {
    const { currentTheme, resolvedTheme, setTheme } = useTheme();

    return <>
        <div>Current Theme: {currentTheme}</div>
        <div>Resolved Theme: {resolvedTheme}</div>

        <button onClick={() => setTheme('light')}>Light</button>
        <button onClick={() => setTheme('dark')}>Dark</button>
        <button onClick={() => setTheme('system')}>System</button>
    </>
}